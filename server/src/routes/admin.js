import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { config } from '../config.js';
import { db, withTransaction } from '../db/index.js';
import { requireAdmin } from '../middleware/auth.js';
import { uploadProductImages } from '../middleware/upload.js';
import { ADMIN_COOKIE_NAME, signAuthToken, verifyPassword } from '../utils/auth.js';
import {
  getStoreSettingsMap,
  hydrateOrders,
  hydrateProducts,
  optimizedImageUrl,
  slugify
} from '../utils/formatters.js';

export const adminRouter = express.Router();

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1)
});

adminRouter.post('/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please provide a valid email and password.' });
  }

  const email = parsed.data.email.toLowerCase();
  const admin = db
    .prepare('SELECT id, email, name, password_hash, role FROM admin_users WHERE email = ?')
    .get(email);

  if (!admin || !verifyPassword(parsed.data.password, admin.password_hash)) {
    return res.status(401).json({ error: 'Invalid admin email or password.' });
  }

  const token = signAuthToken({ sub: admin.id, email: admin.email, role: admin.role });
  res.cookie(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.nodeEnv === 'production',
    maxAge: 12 * 60 * 60 * 1000,
    path: '/'
  });

  res.json({
    admin: {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role
    }
  });
});

adminRouter.post('/logout', (_req, res) => {
  res.clearCookie(ADMIN_COOKIE_NAME, { path: '/' });
  res.json({ ok: true });
});

adminRouter.get('/me', requireAdmin, (req, res) => {
  res.json({ admin: req.admin });
});

adminRouter.get('/overview', requireAdmin, (_req, res) => {
  const revenueRow = db
    .prepare(
      "SELECT COALESCE(SUM(total_amount), 0) AS total_revenue, COUNT(*) AS paid_orders FROM orders WHERE payment_status = 'PAID'"
    )
    .get();
  const orderStats = db
    .prepare(
      `SELECT
        COUNT(*) AS total_orders,
        SUM(CASE WHEN payment_status = 'PENDING_PAYMENT' THEN 1 ELSE 0 END) AS pending_orders,
        SUM(CASE WHEN payment_status = 'FAILED' THEN 1 ELSE 0 END) AS failed_orders
       FROM orders`
    )
    .get();
  const productStats = db
    .prepare(
      `SELECT
        COUNT(*) AS total_products,
        SUM(CASE WHEN stock <= 5 THEN 1 ELSE 0 END) AS low_stock_products,
        SUM(CASE WHEN stock = 0 THEN 1 ELSE 0 END) AS out_of_stock_products
       FROM products`
    )
    .get();
  const categoryCount = db.prepare('SELECT COUNT(*) AS count FROM categories').get().count;
  const recentOrderRows = db
    .prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 6')
    .all();

  const lowStockRows = db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.stock <= 5
       ORDER BY p.stock ASC, p.id ASC
       LIMIT 6`
    )
    .all();

  res.json({
    stats: {
      totalRevenue: revenueRow.total_revenue || 0,
      paidOrders: revenueRow.paid_orders || 0,
      totalOrders: orderStats.total_orders || 0,
      pendingOrders: orderStats.pending_orders || 0,
      failedOrders: orderStats.failed_orders || 0,
      totalProducts: productStats.total_products || 0,
      lowStockProducts: productStats.low_stock_products || 0,
      outOfStockProducts: productStats.out_of_stock_products || 0,
      totalCategories: categoryCount
    },
    recentOrders: hydrateOrders(recentOrderRows),
    lowStockItems: hydrateProducts(lowStockRows)
  });
});

// Upload multiple product images
adminRouter.post('/upload', requireAdmin, (req, res) => {
  uploadProductImages.array('images', 8)(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Image upload failed.' });
    }
    const files = req.files || [];
    if (files.length === 0) {
      return res.status(400).json({ error: 'Please select at least one saree image to upload.' });
    }
    const urls = files.map((file) => `/uploads/products/${file.filename}`);
    res.status(201).json({ urls });
  });
});

// Products CRUD
const productSchema = z.object({
  categoryId: z.coerce.number().int().positive(),
  name: z.string().trim().min(2, 'Product name is required').max(180),
  slug: z.string().trim().optional(),
  sku: z.string().trim().max(60).optional().default(''),
  price: z.coerce.number().int().min(1, 'Price must be at least ₹1'),
  compareAtPrice: z.union([z.coerce.number().int().positive(), z.null(), z.literal('')]).optional(),
  description: z.string().trim().min(5, 'Description is required').max(4000),
  fabricDetails: z.string().trim().min(2, 'Fabric details are required').max(500),
  weaveType: z.string().trim().max(200).optional().default(''),
  lengthDetails: z
    .string()
    .trim()
    .max(200)
    .optional()
    .default('6.3 meters (including 0.8m unstitched blouse piece)'),
  blousePiece: z
    .string()
    .trim()
    .max(250)
    .optional()
    .default('Included (Unstitched matching silk blouse piece)'),
  careInstructions: z
    .string()
    .trim()
    .max(400)
    .optional()
    .default('Dry clean only. Store wrapped in breathable muslin cloth.'),
  availableColors: z.array(z.string().trim().min(1)).optional().default(['Deep Maroon']),
  stock: z.coerce.number().int().min(0, 'Stock cannot be negative'),
  isNewArrival: z.boolean().optional().default(false),
  isFeatured: z.boolean().optional().default(false),
  images: z
    .array(
      z.object({
        url: z.string().trim().min(1),
        alt: z.string().trim().optional().default('')
      })
    )
    .min(1, 'At least one product photograph is required')
});

function ensureUniqueProductSlug(baseSlug, excludeId = null) {
  const clean = slugify(baseSlug) || `saree-${Date.now()}`;
  let candidate = clean;
  let counter = 1;
  while (true) {
    const existing = excludeId
      ? db.prepare('SELECT id FROM products WHERE slug = ? AND id != ?').get(candidate, excludeId)
      : db.prepare('SELECT id FROM products WHERE slug = ?').get(candidate);
    if (!existing) return candidate;
    counter += 1;
    candidate = `${clean}-${counter}`;
  }
}

adminRouter.get('/products', requireAdmin, (_req, res) => {
  const rows = db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       ORDER BY p.id DESC`
    )
    .all();
  res.json(hydrateProducts(rows));
});

adminRouter.post('/products', requireAdmin, (req, res) => {
  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid product payload.'
    });
  }

  const data = parsed.data;
  const category = db.prepare('SELECT id FROM categories WHERE id = ?').get(data.categoryId);
  if (!category) {
    return res.status(400).json({ error: 'Selected category does not exist.' });
  }

  const slug = ensureUniqueProductSlug(data.slug || data.name);
  const compareAt =
    data.compareAtPrice === '' || data.compareAtPrice == null ? null : Number(data.compareAtPrice);

  const created = withTransaction(() => {
    const result = db
      .prepare(
        `INSERT INTO products (
          category_id, name, slug, sku, price, compare_at_price, description,
          fabric_details, weave_type, length_details, blouse_piece, care_instructions,
          available_colors, stock, is_new_arrival, is_featured
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        data.categoryId,
        data.name,
        slug,
        data.sku || `ARN-${Date.now().toString().slice(-5)}`,
        data.price,
        compareAt,
        data.description,
        data.fabricDetails,
        data.weaveType,
        data.lengthDetails,
        data.blousePiece,
        data.careInstructions,
        JSON.stringify(data.availableColors),
        data.stock,
        data.isNewArrival ? 1 : 0,
        data.isFeatured ? 1 : 0
      );

    const productId = result.lastInsertRowid;
    const insertImg = db.prepare(
      'INSERT INTO product_images (product_id, image_url, alt_text, sort_order) VALUES (?, ?, ?, ?)'
    );
    data.images.forEach((img, index) => {
      insertImg.run(productId, img.url, img.alt || data.name, index);
    });

    const row = db
      .prepare(
        `SELECT p.*, c.name AS category_name, c.slug AS category_slug
         FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?`
      )
      .get(productId);
    return hydrateProducts([row])[0];
  });

  res.status(201).json(created);
});

adminRouter.put('/products/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  const parsed = productSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid product update payload.'
    });
  }

  const data = parsed.data;
  const slug = ensureUniqueProductSlug(data.slug || data.name, id);
  const compareAt =
    data.compareAtPrice === '' || data.compareAtPrice == null ? null : Number(data.compareAtPrice);

  const updated = withTransaction(() => {
    db.prepare(
      `UPDATE products
       SET category_id = ?, name = ?, slug = ?, sku = ?, price = ?, compare_at_price = ?,
           description = ?, fabric_details = ?, weave_type = ?, length_details = ?,
           blouse_piece = ?, care_instructions = ?, available_colors = ?, stock = ?,
           is_new_arrival = ?, is_featured = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      data.categoryId,
      data.name,
      slug,
      data.sku || existing.sku,
      data.price,
      compareAt,
      data.description,
      data.fabricDetails,
      data.weaveType,
      data.lengthDetails,
      data.blousePiece,
      data.careInstructions,
      JSON.stringify(data.availableColors),
      data.stock,
      data.isNewArrival ? 1 : 0,
      data.isFeatured ? 1 : 0,
      id
    );

    db.prepare('DELETE FROM product_images WHERE product_id = ?').run(id);
    const insertImg = db.prepare(
      'INSERT INTO product_images (product_id, image_url, alt_text, sort_order) VALUES (?, ?, ?, ?)'
    );
    data.images.forEach((img, index) => {
      insertImg.run(id, img.url, img.alt || data.name, index);
    });

    const row = db
      .prepare(
        `SELECT p.*, c.name AS category_name, c.slug AS category_slug
         FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?`
      )
      .get(id);
    return hydrateProducts([row])[0];
  });

  res.json(updated);
});

adminRouter.patch('/products/:id/quick', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const schema = z.object({
    price: z.coerce.number().int().min(1).optional(),
    stock: z.coerce.number().int().min(0).optional(),
    isNewArrival: z.boolean().optional()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid price or stock value.' });
  }

  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Product not found.' });

  const nextPrice = parsed.data.price ?? existing.price;
  const nextStock = parsed.data.stock ?? existing.stock;
  const nextNewArrival =
    parsed.data.isNewArrival !== undefined
      ? parsed.data.isNewArrival
        ? 1
        : 0
      : existing.is_new_arrival;

  db.prepare(
    "UPDATE products SET price = ?, stock = ?, is_new_arrival = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(nextPrice, nextStock, nextNewArrival, id);

  const row = db
    .prepare(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug
       FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?`
    )
    .get(id);
  res.json(hydrateProducts([row])[0]);
});

adminRouter.delete('/products/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM products WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Product not found.' });

  const images = db
    .prepare('SELECT image_url FROM product_images WHERE product_id = ?')
    .all(id);

  db.prepare('DELETE FROM products WHERE id = ?').run(id);

  // Clean up uploaded files in /uploads/products/ if no other product references them
  for (const img of images) {
    if (img.image_url?.startsWith('/uploads/products/')) {
      const stillUsed = db
        .prepare('SELECT 1 FROM product_images WHERE image_url = ? LIMIT 1')
        .get(img.image_url);
      if (!stillUsed) {
        const filename = path.basename(img.image_url);
        const fullPath = path.join(config.uploadsDir, filename);
        fs.rm(fullPath, { force: true }, () => {});
      }
    }
  }

  res.json({ deleted: true, id });
});

// Categories CRUD
const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(100),
  slug: z.string().trim().optional(),
  description: z.string().trim().max(500).optional().default(''),
  imageUrl: z.string().trim().optional().default('/images/categories/silk-sarees.webp'),
  displayOrder: z.coerce.number().int().min(0).optional().default(0)
});

adminRouter.get('/categories', requireAdmin, (_req, res) => {
  const rows = db
    .prepare(
      `SELECT c.*, COUNT(p.id) AS product_count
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

adminRouter.post('/categories', requireAdmin, (req, res) => {
  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid category.' });
  }
  const data = parsed.data;
  const slug = slugify(data.slug || data.name);
  const exists = db.prepare('SELECT id FROM categories WHERE slug = ?').get(slug);
  if (exists) {
    return res.status(409).json({ error: 'A category with this slug already exists.' });
  }

  const result = db
    .prepare(
      'INSERT INTO categories (name, slug, description, image_url, display_order) VALUES (?, ?, ?, ?, ?)'
    )
    .run(data.name, slug, data.description, data.imageUrl, data.displayOrder);

  const row = db.prepare('SELECT * FROM categories WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    imageUrl: optimizedImageUrl(row.image_url),
    displayOrder: row.display_order,
    productCount: 0
  });
});

adminRouter.put('/categories/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Category not found.' });

  const parsed = categorySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid category.' });
  }
  const data = parsed.data;
  const slug = slugify(data.slug || data.name);
  const conflict = db
    .prepare('SELECT id FROM categories WHERE slug = ? AND id != ?')
    .get(slug, id);
  if (conflict) {
    return res.status(409).json({ error: 'Another category already uses this slug.' });
  }

  db.prepare(
    'UPDATE categories SET name = ?, slug = ?, description = ?, image_url = ?, display_order = ? WHERE id = ?'
  ).run(data.name, slug, data.description, data.imageUrl, data.displayOrder, id);

  const row = db
    .prepare(
      `SELECT c.*, COUNT(p.id) AS product_count
       FROM categories c LEFT JOIN products p ON p.category_id = c.id
       WHERE c.id = ? GROUP BY c.id`
    )
    .get(id);

  res.json({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    imageUrl: optimizedImageUrl(row.image_url),
    displayOrder: row.display_order,
    productCount: row.product_count
  });
});

adminRouter.delete('/categories/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM categories WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Category not found.' });

  const linked = db.prepare('SELECT COUNT(*) AS count FROM products WHERE category_id = ?').get(id);
  if (linked.count > 0) {
    return res.status(409).json({
      error: `Cannot delete category with ${linked.count} assigned product(s). Reassign them first.`
    });
  }

  db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  res.json({ deleted: true, id });
});

// Orders Management
adminRouter.get('/orders', requireAdmin, (_req, res) => {
  const rows = db.prepare('SELECT * FROM orders ORDER BY id DESC').all();
  res.json(hydrateOrders(rows));
});

adminRouter.patch('/orders/:id/status', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const schema = z.object({
    orderStatus: z.enum(['AWAITING_PAYMENT', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED'])
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid order fulfillment status.' });
  }

  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });

  const nextStatus = parsed.data.orderStatus;
  if (
    ['CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED'].includes(nextStatus) &&
    order.payment_status !== 'PAID'
  ) {
    return res.status(400).json({
      error: 'Unpaid orders cannot be moved to confirmed, packed, shipped, or delivered status.'
    });
  }

  db.prepare("UPDATE orders SET order_status = ?, updated_at = datetime('now') WHERE id = ?").run(
    nextStatus,
    id
  );
  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
  res.json(hydrateOrders([updated])[0]);
});

// Store Configuration Management
adminRouter.get('/settings', requireAdmin, (_req, res) => {
  res.json(getStoreSettingsMap());
});

adminRouter.put('/settings', requireAdmin, (req, res) => {
  const schema = z.object({
    whatsapp_number: z.string().trim().min(8).max(20),
    store_email: z.string().trim().email(),
    store_phone: z.string().trim().min(6).max(30),
    store_address: z.string().trim().min(5).max(300),
    instagram_handle: z.string().trim().min(2).max(80),
    shipping_fee: z.coerce.number().int().min(0).max(5000).optional()
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid settings.' });
  }

  const upsert = db.prepare(
    'INSERT INTO store_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  );
  for (const [k, v] of Object.entries(parsed.data)) {
    if (v !== undefined) {
      const cleanVal = k === 'whatsapp_number' ? String(v).replace(/\D/g, '') : String(v);
      upsert.run(k, cleanVal);
    }
  }

  res.json(getStoreSettingsMap());
});
