import { db } from '../db/index.js';

export function optimizedImageUrl(url) {
  if (typeof url !== 'string' || !url.startsWith('/images/')) return url;
  return url.replace(/\.(?:jpe?g|png)$/i, '.webp');
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getStoreSettingsMap() {
  const rows = db.prepare('SELECT key, value FROM store_settings').all();
  const map = {};
  for (const row of rows) {
    map[row.key] = row.value;
  }
  return map;
}

export function hydrateProducts(productRows) {
  if (!productRows || productRows.length === 0) return [];

  const productIds = productRows.map((p) => p.id);
  const placeholders = productIds.map(() => '?').join(',');
  const imageRows = db
    .prepare(
      `SELECT id, product_id, image_url, alt_text, sort_order
       FROM product_images
       WHERE product_id IN (${placeholders})
       ORDER BY sort_order ASC, id ASC`
    )
    .all(...productIds);

  const imagesByProduct = new Map();
  for (const img of imageRows) {
    if (!imagesByProduct.has(img.product_id)) {
      imagesByProduct.set(img.product_id, []);
    }
    imagesByProduct.get(img.product_id).push({
      id: img.id,
      url: optimizedImageUrl(img.image_url),
      alt: img.alt_text,
      sortOrder: img.sort_order
    });
  }

  return productRows.map((row) => {
    let availableColors = [];
    try {
      availableColors = JSON.parse(row.available_colors || '[]');
    } catch {
      availableColors = [];
    }

    const images = imagesByProduct.get(row.id) || [];
    return {
      id: row.id,
      categoryId: row.category_id,
      categoryName: row.category_name || '',
      categorySlug: row.category_slug || '',
      name: row.name,
      slug: row.slug,
      sku: row.sku,
      price: row.price,
      compareAtPrice: row.compare_at_price,
      description: row.description,
      fabricDetails: row.fabric_details,
      weaveType: row.weave_type,
      lengthDetails: row.length_details,
      blousePiece: row.blouse_piece,
      careInstructions: row.care_instructions,
      availableColors,
      stock: row.stock,
      inStock: row.stock > 0,
      isNewArrival: Boolean(row.is_new_arrival),
      isFeatured: Boolean(row.is_featured),
      images,
      primaryImage: images[0]?.url || '',
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  });
}

export function hydrateOrders(orderRows) {
  if (!orderRows || orderRows.length === 0) return [];
  const orderIds = orderRows.map((o) => o.id);
  const placeholders = orderIds.map(() => '?').join(',');
  const itemRows = db
    .prepare(
      `SELECT id, order_id, product_id, product_name, product_slug, product_image,
              selected_color, unit_price, quantity, line_total
       FROM order_items
       WHERE order_id IN (${placeholders})
       ORDER BY id ASC`
    )
    .all(...orderIds);

  const itemsByOrder = new Map();
  for (const item of itemRows) {
    if (!itemsByOrder.has(item.order_id)) {
      itemsByOrder.set(item.order_id, []);
    }
    itemsByOrder.get(item.order_id).push({
      id: item.id,
      productId: item.product_id,
      productName: item.product_name,
      productSlug: item.product_slug,
      productImage: item.product_image,
      selectedColor: item.selected_color,
      unitPrice: item.unit_price,
      quantity: item.quantity,
      lineTotal: item.line_total
    });
  }

  return orderRows.map((row) => ({
    id: row.id,
    orderNumber: row.order_number,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone,
    shippingAddress: row.shipping_address,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
    paymentMethod: row.payment_method,
    paymentGateway: row.payment_gateway,
    paymentStatus: row.payment_status,
    orderStatus: row.order_status,
    razorpayOrderId: row.razorpay_order_id,
    razorpayPaymentId: row.razorpay_payment_id,
    signatureVerified: Boolean(row.signature_verified),
    acknowledgedNoReturnPolicy: Boolean(row.acknowledged_no_return_policy),
    subtotal: row.subtotal,
    shippingFee: row.shipping_fee,
    totalAmount: row.total_amount,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    paidAt: row.paid_at,
    items: itemsByOrder.get(row.id) || []
  }));
}
