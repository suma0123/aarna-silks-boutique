import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(rootDir, '.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const authSecret = process.env.AUTH_SECRET || '';
const adminPassword = process.env.ADMIN_PASSWORD || '';

if (authSecret.length < 32) {
  throw new Error('Set AUTH_SECRET to a unique value with at least 32 characters.');
}
if (!process.env.ADMIN_EMAIL || adminPassword.length < 14) {
  throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD; the password must have at least 14 characters.');
}
if (nodeEnv === 'production' && process.env.PUBLIC_SHARE_MODE === 'true') {
  throw new Error('PUBLIC_SHARE_MODE cannot be enabled in production.');
}

export const config = {
  rootDir,
  serverDir: path.resolve(__dirname, '..'),
  clientDistDir: path.join(rootDir, 'client', 'dist'),
  uploadsDir: process.env.UPLOADS_DIR || path.join(rootDir, 'server', 'uploads', 'products'),
  dbPath: process.env.DB_PATH || path.join(rootDir, 'server', 'data', 'aarna_silks.db'),
  port: Number(process.env.PORT) || 5050,
  nodeEnv,
  publicShareMode: process.env.PUBLIC_SHARE_MODE === 'true',
  clientOrigin:
    process.env.CLIENT_ORIGIN || process.env.RENDER_EXTERNAL_URL || 'http://localhost:5173',
  authSecret,
  adminEmail: (process.env.ADMIN_EMAIL || 'admin@aarnasilks.com').toLowerCase().trim(),
  adminPassword,
  razorpayKeyId: (process.env.RAZORPAY_KEY_ID || '').trim(),
  razorpayKeySecret: (process.env.RAZORPAY_KEY_SECRET || '').trim(),
  razorpayWebhookSecret: (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim(),
  allowLocalPaymentSimulation:
    (process.env.ALLOW_LOCAL_PAYMENT_SIMULATION ?? String(nodeEnv !== 'production')) === 'true',
  whatsappNumber: (process.env.WHATSAPP_NUMBER || '919876543210').replace(/\D/g, ''),
  storeEmail: process.env.STORE_EMAIL || 'concierge@aarnasilks.com',
  storePhone: process.env.STORE_PHONE || '+91 98765 43210',
  storeAddress:
    process.env.STORE_ADDRESS || '14 Heritage Silk Arcade, T. Nagar, Chennai, Tamil Nadu 600017',
  instagramHandle: process.env.INSTAGRAM_HANDLE || '@aarnasilks'
};
