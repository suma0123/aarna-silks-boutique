import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import compression from 'compression';
import fs from 'node:fs';
import helmet from 'helmet';
import path from 'node:path';
import { config } from './config.js';
import { seedDatabase } from './db/seed.js';
import { adminRouter } from './routes/admin.js';
import { ordersRouter, razorpayWebhookHandler } from './routes/orders.js';
import { publicRouter } from './routes/public.js';

seedDatabase();

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(compression({ threshold: 1024 }));

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false
  })
);

app.use(
  cors({
    origin: config.clientOrigin,
    credentials: true
  })
);

// Razorpay webhook requires raw body verification before JSON parsing
app.post(
  '/api/payments/webhook',
  express.raw({ type: 'application/json' }),
  razorpayWebhookHandler
);

app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());

// Serve uploaded saree images & public images
app.use(
  '/uploads',
  express.static(path.dirname(config.uploadsDir), {
    maxAge: '1d',
    immutable: false
  })
);

// API Routes
app.use('/api', publicRouter);
app.use('/api', ordersRouter);
if (config.publicShareMode && !config.demoAdminEnabled) {
  app.use('/api/admin', (_req, res) => {
    res.status(403).json({ error: 'Admin access is disabled for this public share.' });
  });
} else {
  app.use('/api/admin', adminRouter);
}

// Serve built React frontend in production (or when client/dist exists)
if (fs.existsSync(config.clientDistDir)) {
  app.use(
    express.static(config.clientDistDir, {
      setHeaders(res, filePath) {
        if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'no-cache');
        } else if (filePath.includes(`${path.sep}assets${path.sep}`) || filePath.match(/\.(?:jpg|jpeg|png|webp|avif|svg|ico)$/i)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
      }
    })
  );
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    res.sendFile(path.join(config.clientDistDir, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error('Unhandled API error:', err);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

app.listen(config.port, () => {
  console.log(`Aarna Silks API listening on http://localhost:${config.port}`);
});
