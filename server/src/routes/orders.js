import crypto from 'node:crypto';
import express from 'express';
import { z } from 'zod';
import { config } from '../config.js';
import { db, withTransaction } from '../db/index.js';
import { verifyHmacSha256 } from '../utils/auth.js';
import { getStoreSettingsMap, hydrateOrders, hydrateProducts } from '../utils/formatters.js';

export const ordersRouter = express.Router();

function isRazorpayLiveConfigured() {
  return Boolean(config.razorpayKeyId && config.razorpayKeySecret);
}

async function createRazorpayOrder(amountInPaise, receiptNumber, notes) {
  const auth = Buffer.from(`${config.razorpayKeyId}:${config.razorpayKeySecret}`).toString(
    'base64'
  );
  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      amount: amountInPaise,
      currency: 'INR',
      receipt: receiptNumber,
      notes
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Razorpay order creation failed (${response.status}): ${errText}`);
  }
  return response.json();
}

async function fetchRazorpayPayment(paymentId) {
  const auth = Buffer.from(`${config.razorpayKeyId}:${config.razorpayKeySecret}`).toString(
    'base64'
  );
  const response = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
    method: 'GET',
    headers: {
      Authorization: `Basic ${auth}`
    }
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Razorpay payment lookup failed (${response.status}): ${errText}`);
  }
  return response.json();
}

function generateOrderNumber() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `ARN-${y}${m}${d}-${rand}`;
}

const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, 'Full name is required').max(120),
  customerEmail: z.string().trim().email('Valid email address is required'),
  customerPhone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{8,20}$/, 'Valid mobile number is required'),
  shippingAddress: z.string().trim().min(6, 'Complete street address is required').max(400),
  city: z.string().trim().min(2, 'City is required').max(80),
  state: z.string().trim().min(2, 'State is required').max(80),
  pincode: z.string().trim().regex(/^\d{6}$/, 'Valid 6-digit PIN code is required'),
  paymentMethod: z.string().optional().default('PREPAID_ONLINE'),
  acknowledgedNoReturnPolicy: z.literal(true, {
    errorMap: () => ({
      message: 'Please acknowledge the Prepaid Only & No Returns/Exchanges policy before payment.'
    })
  }),
  notes: z.string().trim().max(500).optional().default(''),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(20),
        selectedColor: z.string().trim().max(60).optional().default('')
      })
    )
    .min(1, 'Your shopping bag is empty')
});

ordersRouter.post('/orders/checkout', async (req, res) => {
  if (config.publicShareMode) {
    return res.status(503).json({ error: 'Checkout is disabled in this demo.' });
  }

  // Explicitly reject Cash on Delivery on the server
  const rawMethod = String(req.body?.paymentMethod || 'PREPAID_ONLINE').toUpperCase();
  if (rawMethod === 'COD' || rawMethod === 'CASH_ON_DELIVERY') {
    return res.status(400).json({
      error: 'Cash on Delivery is not available. Aarna Silks accepts online prepaid orders only.'
    });
  }

  const parsed = checkoutSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid checkout information.'
    });
  }

  const data = parsed.data;
  const settings = getStoreSettingsMap();
  const shippingFee = Number(settings.shipping_fee || 0);

  // Merge duplicate product + color entries safely
  const requestedItems = [];
  for (const item of data.items) {
    const existing = requestedItems.find(
      (i) => i.productId === item.productId && i.selectedColor === item.selectedColor
    );
    if (existing) existing.quantity += item.quantity;
    else requestedItems.push({ ...item });
  }

  // Validate products and stock strictly from database
  const totalQtyByProduct = new Map();
  for (const item of requestedItems) {
    totalQtyByProduct.set(
      item.productId,
      (totalQtyByProduct.get(item.productId) || 0) + item.quantity
    );
  }

  const productIds = Array.from(totalQtyByProduct.keys());
  const placeholders = productIds.map(() => '?').join(',');
  const productRows = db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.id IN (${placeholders})`
    )
    .all(...productIds);

  const hydratedMap = new Map(hydrateProducts(productRows).map((p) => [p.id, p]));

  let subtotal = 0;
  const validatedLineItems = [];

  for (const item of requestedItems) {
    const product = hydratedMap.get(item.productId);
    if (!product) {
      return res.status(400).json({
        error: 'One or more sarees in your bag are no longer available.'
      });
    }
    const requestedTotalForProduct = totalQtyByProduct.get(item.productId);
    if (product.stock < requestedTotalForProduct) {
      return res.status(409).json({
        error:
          product.stock === 0
            ? `${product.name} is currently out of stock.`
            : `Only ${product.stock} piece(s) of ${product.name} remain in stock.`
      });
    }

    const lineTotal = product.price * item.quantity;
    subtotal += lineTotal;
    validatedLineItems.push({
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      productImage: product.primaryImage,
      selectedColor: item.selectedColor || product.availableColors[0] || 'Standard',
      unitPrice: product.price,
      quantity: item.quantity,
      lineTotal
    });
  }

  const totalAmount = subtotal + shippingFee;
  const orderNumber = generateOrderNumber();

  const liveRazorpay = isRazorpayLiveConfigured();
  if (!liveRazorpay && !config.allowLocalPaymentSimulation) {
    return res.status(503).json({
      error:
        'Online payment gateway (Razorpay) requires merchant API credentials configuration before prepaid checkout can proceed.'
    });
  }

  let gatewayName = 'RAZORPAY';
  let razorpayOrderId = null;

  try {
    if (liveRazorpay) {
      const rpOrder = await createRazorpayOrder(totalAmount * 100, orderNumber, {
        order_number: orderNumber,
        customer_email: data.customerEmail
      });
      razorpayOrderId = rpOrder.id;
      gatewayName = 'RAZORPAY';
    } else {
      razorpayOrderId = `order_sbx_${crypto.randomBytes(8).toString('hex')}`;
      gatewayName = 'RAZORPAY_SANDBOX';
    }
  } catch (err) {
    console.error('Payment order initialization error:', err);
    return res.status(502).json({
      error: 'Unable to initialize Razorpay prepaid order at the moment. Please try again.'
    });
  }

  const createdOrder = withTransaction(() => {
    const result = db
      .prepare(
        `INSERT INTO orders (
          order_number, customer_name, customer_email, customer_phone,
          shipping_address, city, state, pincode,
          payment_method, payment_gateway, payment_status, order_status,
          razorpay_order_id, signature_verified, acknowledged_no_return_policy,
          subtotal, shipping_fee, total_amount, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PREPAID_ONLINE', ?, 'PENDING_PAYMENT', 'AWAITING_PAYMENT', ?, 0, 1, ?, ?, ?, ?)`
      )
      .run(
        orderNumber,
        data.customerName,
        data.customerEmail,
        data.customerPhone,
        data.shippingAddress,
        data.city,
        data.state,
        data.pincode,
        gatewayName,
        razorpayOrderId,
        subtotal,
        shippingFee,
        totalAmount,
        data.notes
      );

    const orderId = result.lastInsertRowid;
    const insertItem = db.prepare(
      `INSERT INTO order_items (
        order_id, product_id, product_name, product_slug, product_image,
        selected_color, unit_price, quantity, line_total
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    for (const line of validatedLineItems) {
      insertItem.run(
        orderId,
        line.productId,
        line.productName,
        line.productSlug,
        line.productImage,
        line.selectedColor,
        line.unitPrice,
        line.quantity,
        line.lineTotal
      );
    }

    const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    return hydrateOrders([row])[0];
  });

  res.status(201).json({
    order: createdOrder,
    paymentSession: {
      gatewayMode: liveRazorpay ? 'RAZORPAY_LIVE_OR_TEST' : 'RAZORPAY_SANDBOX',
      keyId: liveRazorpay ? config.razorpayKeyId : 'rzp_sandbox_demo',
      razorpayOrderId,
      amountPaise: totalAmount * 100,
      currency: 'INR',
      prefill: {
        name: data.customerName,
        email: data.customerEmail,
        contact: data.customerPhone
      }
    }
  });
});

// Server-side Sandbox Payment Challenge (only when Razorpay merchant keys are unconfigured and local simulation is enabled)
ordersRouter.post('/payments/sandbox-authorize', (req, res) => {
  if (isRazorpayLiveConfigured() || !config.allowLocalPaymentSimulation) {
    return res.status(403).json({
      error: 'Sandbox test authorization is disabled when live Razorpay merchant keys are configured.'
    });
  }

  const schema = z.object({
    orderId: z.number().int().positive(),
    outcome: z.enum(['SUCCESS', 'FAILED'])
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid sandbox authorization payload.' });
  }

  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(parsed.data.orderId);
  if (!order || order.payment_gateway !== 'RAZORPAY_SANDBOX') {
    return res.status(404).json({ error: 'Sandbox order not found.' });
  }

  if (order.payment_status === 'PAID') {
    return res.status(409).json({ error: 'This order has already been paid.' });
  }

  if (parsed.data.outcome === 'FAILED') {
    db.prepare(
      `UPDATE orders
       SET payment_status = 'FAILED', order_status = 'CANCELLED', updated_at = datetime('now')
       WHERE id = ?`
    ).run(order.id);

    const updated = hydrateOrders([db.prepare('SELECT * FROM orders WHERE id = ?').get(order.id)])[0];
    return res.status(200).json({
      outcome: 'FAILED',
      order: updated,
      message: 'Test gateway declined the transaction. Order remains unpaid.'
    });
  }

  // Generate server-signed Razorpay-format payment payload that must still pass /api/payments/verify
  const paymentId = `pay_sbx_${crypto.randomBytes(8).toString('hex')}`;
  const signature = crypto
    .createHmac('sha256', config.authSecret)
    .update(`${order.razorpay_order_id}|${paymentId}`)
    .digest('hex');

  return res.json({
    outcome: 'SUCCESS',
    razorpay_order_id: order.razorpay_order_id,
    razorpay_payment_id: paymentId,
    razorpay_signature: signature
  });
});

const verifyPaymentSchema = z.object({
  orderId: z.number().int().positive(),
  razorpay_order_id: z.string().trim().min(6),
  razorpay_payment_id: z.string().trim().min(6),
  razorpay_signature: z.string().trim().min(16)
});

function finalizeVerifiedPaidOrder(orderId, razorpayPaymentId, razorpaySignature) {
  return withTransaction(() => {
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    if (!order) {
      throw Object.assign(new Error('Order not found.'), { statusCode: 404 });
    }

    if (order.payment_status === 'PAID') {
      return hydrateOrders([order])[0];
    }

    const items = db
      .prepare('SELECT * FROM order_items WHERE order_id = ?')
      .all(order.id);

    // Check and decrement stock atomically
    for (const item of items) {
      if (!item.product_id) continue;
      const product = db
        .prepare('SELECT id, name, stock FROM products WHERE id = ?')
        .get(item.product_id);
      if (!product || product.stock < item.quantity) {
        throw Object.assign(
          new Error(
            `Insufficient stock to finalize ${item.product_name}. Payment requires refund/review.`
          ),
          { statusCode: 409 }
        );
      }
      db.prepare("UPDATE products SET stock = stock - ?, updated_at = datetime('now') WHERE id = ?").run(
        item.quantity,
        product.id
      );
    }

    db.prepare(
      `UPDATE orders
       SET payment_status = 'PAID',
           order_status = 'CONFIRMED',
           razorpay_payment_id = ?,
           razorpay_signature = ?,
           signature_verified = 1,
           paid_at = datetime('now'),
           updated_at = datetime('now')
       WHERE id = ?`
    ).run(razorpayPaymentId, razorpaySignature, order.id);

    const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(order.id);
    return hydrateOrders([updated])[0];
  });
}

ordersRouter.post('/payments/verify', async (req, res) => {
  const parsed = verifyPaymentSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Incomplete payment verification signature payload. Order cannot be marked as paid.'
    });
  }

  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  if (!order) {
    return res.status(404).json({ error: 'Order not found.' });
  }

  if (order.razorpay_order_id !== razorpay_order_id) {
    return res.status(400).json({ error: 'Razorpay order ID mismatch. Verification rejected.' });
  }

  if (order.payment_gateway === 'RAZORPAY') {
    if (!isRazorpayLiveConfigured()) {
      return res.status(503).json({ error: 'Razorpay secret not configured on server.' });
    }
    const validSig = verifyHmacSha256(
      `${razorpay_order_id}|${razorpay_payment_id}`,
      razorpay_signature,
      config.razorpayKeySecret
    );
    if (!validSig) {
      db.prepare(
        "UPDATE orders SET payment_status = 'FAILED', updated_at = datetime('now') WHERE id = ? AND payment_status != 'PAID'"
      ).run(order.id);
      return res.status(400).json({
        error: 'Cryptographic payment signature verification failed.'
      });
    }

    // Confirm directly with Razorpay Payments API that payment is captured/authorized for exact amount
    try {
      const rpPayment = await fetchRazorpayPayment(razorpay_payment_id);
      if (
        rpPayment.order_id !== razorpay_order_id ||
        rpPayment.amount !== order.total_amount * 100 ||
        rpPayment.currency !== 'INR' ||
        !['captured', 'authorized'].includes(rpPayment.status)
      ) {
        return res.status(400).json({
          error: 'Razorpay gateway payment record does not confirm captured full amount.'
        });
      }
    } catch (err) {
      console.error('Razorpay server verification lookup error:', err);
      return res.status(502).json({
        error: 'Unable to confirm payment capture with Razorpay API.'
      });
    }
  } else if (order.payment_gateway === 'RAZORPAY_SANDBOX') {
    if (!config.allowLocalPaymentSimulation) {
      return res.status(403).json({ error: 'Sandbox payment verification disabled.' });
    }
    const validSandboxSig = verifyHmacSha256(
      `${razorpay_order_id}|${razorpay_payment_id}`,
      razorpay_signature,
      config.authSecret
    );
    if (!validSandboxSig) {
      return res.status(400).json({
        error: 'Invalid sandbox payment signature. Order remains unpaid.'
      });
    }
  } else {
    return res.status(400).json({ error: 'Unsupported payment gateway.' });
  }

  try {
    const confirmedOrder = finalizeVerifiedPaidOrder(
      order.id,
      razorpay_payment_id,
      razorpay_signature
    );
    return res.json({
      verified: true,
      order: confirmedOrder
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      error: err.message || 'Could not finalize verified order.'
    });
  }
});

ordersRouter.post('/payments/mark-failed', (req, res) => {
  const schema = z.object({
    orderId: z.number().int().positive(),
    reason: z.string().max(300).optional()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid request' });
  }
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(parsed.data.orderId);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  if (order.payment_status === 'PAID') {
    return res.status(409).json({ error: 'Paid order cannot be marked failed.' });
  }
  db.prepare(
    `UPDATE orders
     SET payment_status = 'FAILED', order_status = 'CANCELLED', updated_at = datetime('now')
     WHERE id = ?`
  ).run(order.id);
  const updated = hydrateOrders([db.prepare('SELECT * FROM orders WHERE id = ?').get(order.id)])[0];
  res.json({ order: updated });
});

// Razorpay Server Webhook (expects raw body attached at mount or req.rawBody)
export function razorpayWebhookHandler(req, res) {
  if (!config.razorpayWebhookSecret) {
    return res.status(503).json({ error: 'Webhook secret not configured.' });
  }
  const signature = req.headers['x-razorpay-signature'];
  const rawBody = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : JSON.stringify(req.body);

  if (!verifyHmacSha256(rawBody, signature, config.razorpayWebhookSecret)) {
    return res.status(400).json({ error: 'Invalid webhook signature.' });
  }

  const event = JSON.parse(rawBody);
  const paymentEntity = event?.payload?.payment?.entity;
  if (!paymentEntity?.order_id) {
    return res.json({ received: true });
  }

  const order = db
    .prepare('SELECT * FROM orders WHERE razorpay_order_id = ?')
    .get(paymentEntity.order_id);
  if (!order) {
    return res.json({ received: true });
  }

  if (event.event === 'payment.captured') {
    try {
      finalizeVerifiedPaidOrder(order.id, paymentEntity.id, String(signature));
    } catch (err) {
      console.error('Webhook order finalization failed:', err);
    }
  } else if (event.event === 'payment.failed' && order.payment_status !== 'PAID') {
    db.prepare(
      "UPDATE orders SET payment_status = 'FAILED', order_status = 'CANCELLED', updated_at = datetime('now') WHERE id = ?"
    ).run(order.id);
  }

  res.json({ received: true });
}

ordersRouter.get('/orders/:orderNumber', (req, res) => {
  const row = db
    .prepare('SELECT * FROM orders WHERE order_number = ?')
    .get(String(req.params.orderNumber || '').trim());

  if (!row) {
    return res.status(404).json({ error: 'Order not found.' });
  }

  const [order] = hydrateOrders([row]);
  res.json(order);
});
