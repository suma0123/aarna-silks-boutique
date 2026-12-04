import express from 'express';
import { z } from 'zod';
import { config } from '../config.js';
import { db } from '../db/index.js';
import { getStoreSettingsMap, hydrateProducts, optimizedImageUrl } from '../utils/formatters.js';

export const publicRouter = express.Router();

publicRouter.get('/health', (_req, res) => {
  const row = db.prepare('SELECT 1 AS ok').get();
  res.json({
    ok: row?.ok === 1,
    database: 'sqlite',
    timestamp: new Date().toISOString()
  });
});

publicRouter.get('/config', (_req, res) => {
  res.set('Cache-Control', 'private, max-age=60');
  const settings = getStoreSettingsMap();
  const razorpayConfigured = Boolean(config.razorpayKeyId && config.razorpayKeySecret);
  res.json({
    storeName: settings.store_name || 'Aarna Silks',
    whatsappNumber: (settings.whatsapp_number || config.whatsappNumber).replace(/\D/g, ''),
    storeEmail: settings.store_email || config.storeEmail,
    storePhone: settings.store_phone || config.storePhone,
    storeAddress: settings.store_address || config.storeAddress,
    instagramHandle: settings.instagram_handle || config.instagramHandle,
    announcementText: settings.announcement_text || 'PREPAID ORDERS ONLY  •  SECURE CHECKOUT',
    footerAnnouncement: settings.footer_announcement || 'Prepaid orders only • No returns or exchanges',
    shippingFee: Number(settings.shipping_fee || 0),
    currency: 'INR',
    currencySymbol: '₹',
    prepaidOnly: true,
    cashOnDeliverySupported: false,
    noReturnsPolicySummary:
      'All orders are strictly prepaid. No returns or exchanges are accepted once delivered, subject to applicable consumer laws.',
    razorpayConfigured,
    razorpayKeyId: razorpayConfigured ? config.razorpayKeyId : null,
    sandboxModeAvailable: !razorpayConfigured && config.allowLocalPaymentSimulation
  });
});

publicRouter.get('/categories', (_req, res) => {
  res.set('Cache-Control', 'public, max-age=300');
  const rows = db
    .prepare(
      `SELECT c.id, c.name, c.slug, c.description, c.image_url, c.display_order,
              COUNT(p.id) AS product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id
       GROUP BY c.id
       ORDER BY c.display_order ASC, c.id ASC`
    )
    .all();

  res.json(
    rows.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      description: r.description,
      imageUrl: optimizedImageUrl(r.image_url),
      displayOrder: r.display_order,
      productCount: r.product_count
    }))
  );
});

publicRouter.get('/products', (req, res) => {
  res.set('Cache-Control', 'public, max-age=30');
  const { category, search, newArrivals, featured, sort, minPrice, maxPrice, limit } = req.query;

  const conditions = [];
  const params = [];

  if (category && String(category).trim() !== 'all') {
    conditions.push('c.slug = ?');
    params.push(String(category).trim());
  }

  if (newArrivals === 'true' || newArrivals === '1') {
    conditions.push('p.is_new_arrival = 1');
  }

  if (featured === 'true' || featured === '1') {
    conditions.push('p.is_featured = 1');
  }

  if (search && String(search).trim()) {
    const term = `%${String(search).trim()}%`;
    conditions.push(
      '(p.name LIKE ? OR p.description LIKE ? OR p.fabric_details LIKE ? OR c.name LIKE ?)'
    );
    params.push(term, term, term, term);
  }

  if (minPrice && Number.isFinite(Number(minPrice))) {
    conditions.push('p.price >= ?');
    params.push(Number(minPrice));
  }

  if (maxPrice && Number.isFinite(Number(maxPrice))) {
    conditions.push('p.price <= ?');
    params.push(Number(maxPrice));
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  let orderBy = 'ORDER BY p.is_new_arrival DESC, p.id ASC';
  if (sort === 'price_asc') orderBy = 'ORDER BY p.price ASC, p.id ASC';
  else if (sort === 'price_desc') orderBy = 'ORDER BY p.price DESC, p.id ASC';
  else if (sort === 'newest') orderBy = 'ORDER BY p.created_at DESC, p.id DESC';

  const limitNum = Number(limit);
  const limitClause =
    Number.isInteger(limitNum) && limitNum > 0 && limitNum <= 100 ? `LIMIT ${limitNum}` : '';

  const rows = db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       ${whereClause}
       ${orderBy}
       ${limitClause}`
    )
    .all(...params);

  res.json(hydrateProducts(rows));
});

const reviewSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(80),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(5, 'Please write a little more about your experience.').max(1000)
});

publicRouter.get('/products/:productId/reviews', (req, res) => {
  const productId = Number(req.params.productId);
  if (!Number.isSafeInteger(productId) || productId < 1) {
    return res.status(400).json({ error: 'Invalid product.' });
  }

  const product = db.prepare('SELECT id FROM products WHERE id = ?').get(productId);
  if (!product) {
    return res.status(404).json({ error: 'Saree product not found.' });
  }

  const reviews = db
    .prepare(
      `SELECT id, customer_name AS name, rating, comment, created_at AS createdAt
       FROM product_reviews
       WHERE product_id = ?
       ORDER BY id DESC
       LIMIT 100`
    )
    .all(productId);
  const summary = db
    .prepare(
      'SELECT COUNT(*) AS totalReviews, COALESCE(AVG(rating), 0) AS averageRating FROM product_reviews WHERE product_id = ?'
    )
    .get(productId);

  res.set('Cache-Control', 'no-store');
  res.json({
    reviews,
    averageRating: summary.averageRating,
    totalReviews: summary.totalReviews
  });
});

publicRouter.post('/products/:productId/reviews', (req, res) => {
  const productId = Number(req.params.productId);
  if (!Number.isSafeInteger(productId) || productId < 1) {
    return res.status(400).json({ error: 'Invalid product.' });
  }

  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Please check the review details.'
    });
  }

  const product = db.prepare('SELECT id FROM products WHERE id = ?').get(productId);
  if (!product) {
    return res.status(404).json({ error: 'Saree product not found.' });
  }

  const result = db
    .prepare(
      `INSERT INTO product_reviews (product_id, customer_name, rating, comment)
       VALUES (?, ?, ?, ?)`
    )
    .run(productId, parsed.data.name, parsed.data.rating, parsed.data.comment);
  const review = db
    .prepare(
      `SELECT id, customer_name AS name, rating, comment, created_at AS createdAt
       FROM product_reviews WHERE id = ?`
    )
    .get(Number(result.lastInsertRowid));

  res.status(201).json({ review });
});

publicRouter.get('/products/:slugOrId', (req, res) => {
  const key = String(req.params.slugOrId || '').trim();
  const isNumeric = /^\d+$/.test(key);
  const row = db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE ${isNumeric ? 'p.id = ?' : 'p.slug = ?'}`
    )
    .get(isNumeric ? Number(key) : key);

  if (!row) {
    return res.status(404).json({ error: 'Saree product not found.' });
  }

  const [product] = hydrateProducts([row]);

  const relatedRows = db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.id != ?
       ORDER BY (p.category_id = ?) DESC, p.is_featured DESC, p.id ASC
       LIMIT 4`
    )
    .all(product.id, product.categoryId);

  res.json({
    ...product,
    relatedProducts: hydrateProducts(relatedRows)
  });
});

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(120),
  email: z.string().trim().email('Please enter a valid email address'),
  phone: z.string().trim().max(30).optional().default(''),
  subject: z.string().trim().max(150).optional().default('Boutique Enquiry'),
  message: z.string().trim().min(5, 'Please enter a brief message').max(2000)
});

publicRouter.post('/contact', (req, res) => {
  if (config.publicShareMode) {
    return res.status(503).json({ error: 'Contact submissions are disabled in this demo.' });
  }

  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid contact request'
    });
  }

  const { name, email, phone, subject, message } = parsed.data;
  const result = db
    .prepare(
      'INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)'
    )
    .run(name, email, phone, subject, message);

  res.status(201).json({
    id: result.lastInsertRowid,
    message: 'Thank you for reaching out to Aarna Silks. Our boutique concierge will respond shortly.'
  });
});
