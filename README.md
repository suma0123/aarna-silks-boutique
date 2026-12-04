# Aarna Silks – Premium Traditional Saree E-Commerce Platform

A complete, responsive, production-ready Indian traditional saree boutique featuring a React + Tailwind CSS storefront, zoomable multi-photo product galleries, customer product reviews, Node.js + Express backend API, persistent SQLite database (with PostgreSQL/Supabase schema parity), Razorpay prepaid-only checkout with server-side HMAC-SHA256 verification, WhatsApp boutique enquiry integration, and a full Admin Dashboard.

## Brand & Visual System

- **Primary**: Deep Burgundy / Maroon (`#72001F`)
- **Secondary**: Warm Cream (`#FFF8EF`)
- **Accent**: Antique Gold (`#A66A27`)
- **Text**: Dark Brown (`#26180F`)
- **Card Surface**: Soft Ivory (`#FFFDF8`)
- **Borders**: Light Beige (`#E7D8C7`)
- **Typography**: `Playfair Display` (headings & product prices), `Lato` (body & medium navigation)

## Quick Start

1. **Install dependencies** (already installed if bootstrapped):
   ```bash
   npm run install:all
   ```
2. **Configure environment before starting the server**:
   Copy `.env.example` to `.env` and set a unique `AUTH_SECRET` (at least 32 characters), `ADMIN_EMAIL`, and `ADMIN_PASSWORD` (at least 14 characters). Also set the following when configuring production:
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
   - `WHATSAPP_NUMBER`
   The server refuses to start if the admin password or auth secret is missing or too weak.
3. **Run in development mode** (starts Express API on `:5050` + Vite on `:5173`):
   ```bash
   npm run dev
   ```
4. **Build & serve production bundle** (Express serves both `/api` and built `client/dist`):
   ```bash
   npm run build
   npm start
   ```

## Production Deployment

The included `render.yaml` configures a free Render web service for a public demo. Checkout, contact submissions, and sandbox payments are disabled. Product reviews can be submitted publicly and are visible to all storefront visitors. The demo admin portal can be enabled by setting `DEMO_ADMIN_ENABLED=true` and adding a strong `ADMIN_EMAIL`, `ADMIN_PASSWORD` (at least 14 characters), and `AUTH_SECRET` (at least 32 characters) as private Render environment variables. Never put these credentials in `render.yaml` or source control. Anyone with the demo admin credentials can change the shared storefront. Free services can sleep after inactivity, and their local SQLite data, reviews, and uploads are temporary and can be lost on restart or redeploy. Do not use this demo deployment to accept real orders or customer information.

For a production store, switch to a paid service with persistent storage, configure strong `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `AUTH_SECRET` values, and add verified Razorpay production credentials. Never commit `.env`, the SQLite database, customer records, or uploaded admin files. Existing local admin changes, orders, contact messages, and uploaded files are not copied to the hosted service.

## Payment Security & Prepaid-Only Policy

- Cash on Delivery (COD) is rejected on both the frontend checkout UI and the server (`POST /api/orders/checkout`).
- Customers must acknowledge the **Prepaid Only • No Returns or Exchanges** policy (subject to applicable consumer laws) before creating a payment order.
- Orders are created as `PENDING_PAYMENT` / `AWAITING_PAYMENT` and **only** transition to `PAID` / `CONFIRMED` after `POST /api/payments/verify` verifies the HMAC-SHA256 signature (plus Razorpay server capture lookup when live keys are configured) or a verified Razorpay webhook (`POST /api/payments/webhook`).
- If `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are not yet set and `ALLOW_LOCAL_PAYMENT_SIMULATION=true`, checkout runs a server-signed **Razorpay Test Sandbox** challenge so end-to-end verification and payment failure handling can be tested locally without exposing a client bypass.

## Database & Storage

- **Local persistence**: Built-in `node:sqlite` database stored at `server/data/aarna_silks.db`.
- **PostgreSQL / Supabase**: `server/src/db/postgres-schema.sql` provides a 1:1 relational DDL reference for Supabase or PostgreSQL migration.
- **Image uploads**: Product photographs uploaded from `/admin` are validated (JPG/PNG/WEBP, max 5MB each) and stored in `server/uploads/products/` served at `/uploads/products/*`.
