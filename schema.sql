-- ═══════════════════════════════════════════════════════════════════
-- MEERA ENTERPRISE — Cloudflare D1 (SQLite) Database Schema
-- Run: npx wrangler d1 execute meera-enterprise-db --remote --file=./schema.sql
-- ═══════════════════════════════════════════════════════════════════

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'owner',
  last_login_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  image_url TEXT,
  featured INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS brands (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  origin TEXT DEFAULT 'Pakistan',
  featured INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  sku TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  slug TEXT,
  brand TEXT,
  category TEXT NOT NULL,
  description TEXT,
  price REAL NOT NULL,
  original_price REAL,
  wholesale_price REAL,
  cost_price REAL,
  moq INTEGER NOT NULL DEFAULT 1,
  stock INTEGER NOT NULL DEFAULT 0,
  low_stock_threshold INTEGER NOT NULL DEFAULT 5,
  badge TEXT DEFAULT '',
  fabric TEXT,
  work_type TEXT,
  stitch_type TEXT DEFAULT 'Unstitched',
  pieces INTEGER NOT NULL DEFAULT 3,
  care TEXT DEFAULT 'Dry Clean Recommended',
  weight_grams INTEGER DEFAULT 650,
  sizes_json TEXT NOT NULL DEFAULT '["Unstitched","XS","S","M","L","XL","Custom"]',
  colors_json TEXT NOT NULL DEFAULT '[]',
  images_json TEXT NOT NULL DEFAULT '[]',
  tags_json TEXT NOT NULL DEFAULT '[]',
  rating REAL NOT NULL DEFAULT 4.8,
  reviews_count INTEGER NOT NULL DEFAULT 0,
  sales_count INTEGER NOT NULL DEFAULT 0,
  featured INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  whatsapp_msg TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_brand ON products(brand);
CREATE INDEX IF NOT EXISTS idx_products_active ON products(active);

CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT UNIQUE,
  email TEXT,
  city TEXT,
  country TEXT DEFAULT 'India',
  address TEXT,
  tier TEXT NOT NULL DEFAULT 'retail' CHECK (tier IN ('retail','wholesale','vip')),
  order_count INTEGER NOT NULL DEFAULT 0,
  total_spent REAL NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  order_number TEXT NOT NULL UNIQUE,
  customer_id TEXT REFERENCES customers(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  customer_email TEXT,
  customer_city TEXT,
  customer_country TEXT DEFAULT 'India',
  address TEXT,
  order_type TEXT NOT NULL DEFAULT 'retail' CHECK (order_type IN ('retail','wholesale')),
  currency TEXT NOT NULL DEFAULT 'INR',
  subtotal REAL NOT NULL DEFAULT 0,
  discount_amount REAL NOT NULL DEFAULT 0,
  coupon_code TEXT,
  shipping_amount REAL NOT NULL DEFAULT 0,
  tax_amount REAL NOT NULL DEFAULT 0,
  total_amount REAL NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','confirmed','processing','shipped','delivered','cancelled')),
  payment_method TEXT NOT NULL DEFAULT 'whatsapp',
  payment_status TEXT NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid','partial','paid','cod','refunded')),
  courier TEXT,
  tracking_number TEXT,
  notes TEXT,
  items_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);

CREATE TABLE IF NOT EXISTS coupons (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL DEFAULT 'percent' CHECK (type IN ('percent','fixed')),
  value REAL NOT NULL,
  min_order REAL NOT NULL DEFAULT 0,
  max_discount REAL,
  usage_limit INTEGER,
  used_count INTEGER NOT NULL DEFAULT 0,
  applies_to TEXT NOT NULL DEFAULT 'all' CHECK (applies_to IN ('all','retail','wholesale')),
  expires_at TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS inquiries (
  id TEXT PRIMARY KEY,
  company_name TEXT,
  contact_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  country TEXT DEFAULT 'India',
  product_name TEXT,
  quantity INTEGER DEFAULT 10,
  budget TEXT,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','quoted','negotiating','won','closed')),
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS hero_slides (
  id TEXT PRIMARY KEY,
  eyebrow TEXT,
  title TEXT NOT NULL,
  description TEXT,
  btn_text TEXT DEFAULT 'Explore Collection',
  btn_link TEXT DEFAULT '/shop',
  secondary_text TEXT DEFAULT 'Bulk / Export Quote',
  image_url TEXT,
  overlay_opacity REAL DEFAULT 0.65,
  active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS activity_logs (
  id TEXT PRIMARY KEY,
  actor TEXT DEFAULT 'Admin',
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id TEXT,
  details TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS reels (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  caption TEXT,
  instagram_url TEXT NOT NULL,
  video_url TEXT,
  poster_url TEXT,
  views TEXT DEFAULT '12.4K',
  likes TEXT DEFAULT '1.2K',
  tag TEXT DEFAULT 'New Drop',
  product_id TEXT,
  active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  store_name TEXT NOT NULL DEFAULT 'MEERA ENTERPRISE',
  tagline TEXT NOT NULL DEFAULT 'Couture & Global Export House',
  email TEXT DEFAULT 'info@meeraexport.com',
  whatsapp TEXT DEFAULT '919825100910',
  secondary_phone TEXT DEFAULT '918141613360',
  instagram TEXT DEFAULT 'pakistanisuits_wholesaler',
  address TEXT DEFAULT 'Shop No. 3, Near Jumma Masjid, Opp. Kamal Gali, Main Road, Chowk Bazar, Surat, Gujarat 395003, India',
  working_hours TEXT DEFAULT 'Mon – Sat · 11:00 AM – 8:00 PM IST',
  logo_url TEXT DEFAULT '/meera-logo.png',
  announcement TEXT DEFAULT 'Worldwide Export Shipping · Authentic Pakistani Designer Suits · Wholesale & Retail Direct from Surat',
  whatsapp_group_url TEXT DEFAULT 'https://wa.me/919825100910?text=Hi%20Meera%20Enterprise!%20I%20would%20like%20to%20join%20your%20catalog%20updates.',
  gst_percent REAL DEFAULT 5,
  free_shipping_min REAL DEFAULT 4999,
  shipping_flat REAL DEFAULT 150,
  rates_json TEXT NOT NULL DEFAULT '{"INR":1,"USD":0.0119,"GBP":0.0094,"AED":0.0437}',
  cod_enabled INTEGER NOT NULL DEFAULT 1,
  wholesale_enabled INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
