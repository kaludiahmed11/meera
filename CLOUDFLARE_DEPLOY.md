# Meera Enterprise — Cloudflare Pages + D1 + R2 Deployment Guide

Zero Supabase required. Your entire frontend, serverless API, SQL database, and zero-egress media storage run on **Cloudflare**.

## Architecture
- **Frontend Hosting**: Cloudflare Pages (`dist/`)
- **Serverless API**: Cloudflare Pages Functions (`functions/api/[[path]].js`)
- **Database**: Cloudflare D1 (Serverless SQLite at the edge — `schema.sql` + `seed.sql`)
- **Media Storage**: Cloudflare R2 Object Storage (`meera-enterprise-media`)
- **Auth**: Native Web Crypto HMAC-SHA256 JWT + SHA-256 salted password hashes (zero external dependencies)

---

## Step 1 — Install Wrangler & Login
```bash
npm install
npx wrangler login
```

## Step 2 — Create Cloudflare D1 Database
```bash
npx wrangler d1 create meera-enterprise-db
```
Copy the printed `database_id` and paste it into `wrangler.toml`:
```toml
[[d1_databases]]
binding = "DB"
database_name = "meera-enterprise-db"
database_id = "YOUR_DATABASE_ID_HERE"
```

Initialize schema & authentic Meera Export catalog seed data:
```bash
# Test locally:
npm run db:init:local

# Push to production D1:
npm run db:init:remote
```

## Step 3 — Create Cloudflare R2 Media Bucket
```bash
npx wrangler r2 bucket create meera-enterprise-media
```
(Images uploaded from Admin → Products or Hero CMS are stored in R2 and served directly at `/api/media/<key>` with aggressive immutable caching and zero egress fees! You can also attach a custom R2 public domain and set `R2_PUBLIC_URL` in `wrangler.toml`.)

## Step 4 — Build & Deploy to Cloudflare Pages
```bash
npm run build
npx wrangler pages deploy dist --project-name=meera-enterprise
```

## Step 5 — Set Production Admin Secrets
In your terminal (or Cloudflare Dashboard → Pages → Settings → Variables and Secrets):
```bash
npx wrangler pages secret put JWT_SECRET --project-name=meera-enterprise
npx wrangler pages secret put ADMIN_EMAIL --project-name=meera-enterprise
npx wrangler pages secret put ADMIN_PASSWORD --project-name=meera-enterprise
```

## Local Full-Stack Development (with local D1 + R2)
```bash
npm run build
npm run db:init:local
npm run cf:dev
```
Then open `http://localhost:8788` (Storefront) and `http://localhost:8788/admin` (Command Center).

## Instant UI Preview (without Wrangler)
```bash
npm run dev
```
Automatically detects when `/api/health` is offline and runs on the built-in reactive preview store (`meera_enterprise_local_db_v2`) so you can test every cart, coupon, wholesale quote, invoice, and admin workflow immediately.

## Admin Default Credentials (Preview / Initial)
- **Email**: `admin@meeraexport.com`
- **Password**: `meera2026`

## Included Admin Modules
- `/admin` — Command Dashboard (KPIs, 7D/14D/30D Revenue Area Chart, Category Velocity Bar Chart, Low-Stock Alerts, Live Feed)
- `/admin/products` — Inventory Engine (SKU, Retail/B2B/Cost pricing, live Margin %, inline stock edit, bulk actions, CSV export, R2 uploads)
- `/admin/orders` — Fulfillment Pipeline (Retail & Export types, courier/tracking, printable GST/Export Invoice, 1-click WhatsApp status updates)
- `/admin/inquiries` — B2B Wholesale Quote CRM (`new → quoted → negotiating → won → closed`)
- `/admin/customers` — Customers CRM (Auto LTV tracking, Retail/Wholesale/VIP tiers, CSV export)
- `/admin/coupons` — Discount & Promo Engine (`MEERA10`, `EXPORT15`, `FIRST500`)
- `/admin/categories` — Categories & Pakistani Designer Houses Manager
- `/admin/hero` — Motion Hero Banner CMS with live preview
- `/admin/activity` — Audit Logs
- `/admin/settings` — Brand identity, Surat address, GST, shipping slabs, multi-currency FX rates (`INR`, `USD`, `GBP`, `AED`), JSON backup & reset
