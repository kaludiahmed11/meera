-- ═══════════════════════════════════════════════════════════════════
-- MEERA ENTERPRISE — Seed Data (Authentic meeraexport.com Catalogue)
-- ═══════════════════════════════════════════════════════════════════

INSERT OR IGNORE INTO settings (id) VALUES (1);

INSERT OR IGNORE INTO categories (id, name, slug, description, image_url, featured, sort_order) VALUES
  ('cat-pakistani', 'Pakistani Suits', 'pakistani-suits', 'Original designer unstitched & semi-stitched ensembles from leading houses', '/images/prod-chiffon.jpg', 1, 1),
  ('cat-lawn', 'Lawn & Cotton', 'lawn-cotton', 'Breathable luxury printed & embroidered lawn collections', '/images/prod-lawn.jpg', 0, 2),
  ('cat-bridal', 'Bridal Lehengas', 'bridal-lehengas', 'Heirloom zardozi & embroidered bridal couture for grand celebrations', '/images/hero-2.jpg', 0, 3),
  ('cat-velvet', 'Velvet & Winter', 'velvet-winter', 'Opulent micro-velvet & shawl ensembles with antique zari work', '/images/hero-1.jpg', 0, 4),
  ('cat-sarees', 'Designer Sarees', 'sarees', 'Sculpted organza, silk & sequined evening sarees', '/images/prod-saree.jpg', 0, 5),
  ('cat-jacquard', 'Jacquard & Chiffon', 'jacquard-chiffon', 'Woven jacquard & sheer chiffon festive drapes', '/images/prod-jacquard.jpg', 0, 6),
  ('cat-kurtis', 'Kurtis & Pret', 'kurtis-pret', 'Tailored ready-to-wear silhouettes for effortless elegance', '/images/prod-lawn.jpg', 0, 7),
  ('cat-salwar', 'Salwar Kameez', 'salwar-kameez', 'Classic festive salwar kameez sets with bordered dupattas', '/images/prod-jacquard.jpg', 0, 8);

INSERT OR IGNORE INTO brands (id, name, slug, origin, featured, sort_order) VALUES
  ('br-adan', 'Adan Libas', 'adan-libas', 'Pakistan', 1, 1),
  ('br-charizma', 'Charizma', 'charizma', 'Pakistan', 1, 2),
  ('br-ramsha', 'Ramsha', 'ramsha', 'Pakistan', 1, 3),
  ('br-tawakkal', 'Tawakkal', 'tawakkal', 'Pakistan', 1, 4),
  ('br-nureh', 'Nureh', 'nureh', 'Pakistan', 1, 5),
  ('br-alzohaib', 'Al-Zohaib', 'al-zohaib', 'Pakistan', 1, 6),
  ('br-azure', 'Azure', 'azure', 'Pakistan', 1, 7),
  ('br-sadabhar', 'Sadabhar', 'sadabhar', 'Pakistan', 1, 8),
  ('br-mariyam', 'Mariyam', 'mariyam', 'Pakistan', 1, 9);

INSERT OR IGNORE INTO hero_slides (id, eyebrow, title, description, btn_text, btn_link, secondary_text, image_url, overlay_opacity, active, sort_order) VALUES
  ('slide-1', 'Autumn / Winter Atelier · 2026', 'Architectural *Olive* & Zari Couture', 'Curated original Pakistani suits, bridal lehengas & festive drapes — shipped direct from Chowk Bazar, Surat to 40+ countries.', 'Explore Collection', '/shop', 'Request Export Quote', '/images/hero-1.jpg', 0.62, 1, 1),
  ('slide-2', 'Bridal & Walima Archive', 'Handcrafted *Bridal* Heirloom Pieces', 'Opulent velvet, dabka & antique gold silhouettes engineered for global boutiques and discerning brides.', 'Shop Bridal', '/shop?category=bridal-lehengas', 'Book Wholesale Call', '/images/hero-2.jpg', 0.60, 1, 2),
  ('slide-3', 'Luxury Lawn & Chiffon Edit', 'Effortless *Summer* Designer Lawn', 'Original catalogs from Adan Libas, Charizma, Ramsha, Tawakkal, Nureh & Al-Zohaib — available in single sets & wholesale.', 'View Catalogues', '/shop?category=lawn-cotton', 'Wholesale Pricing', '/images/prod-chiffon.jpg', 0.68, 1, 3);

INSERT OR IGNORE INTO products (id, sku, name, slug, brand, category, description, price, original_price, wholesale_price, cost_price, moq, stock, low_stock_threshold, badge, fabric, work_type, stitch_type, pieces, care, weight_grams, sizes_json, colors_json, images_json, tags_json, rating, reviews_count, sales_count, featured, active) VALUES
  ('p-01', 'ME-AL-101', 'Janira Semi-Stitched Fancy Chiffon by Adan Libas', 'janira-chiffon-adan-libas', 'Adan Libas', 'pakistani-suits', 'Ethereal sage-olive chiffon ensemble featuring dense resham, sequin, and tilla embroidery with a richly bordered organza dupatta.', 3499, 4899, 2650, 1950, 6, 24, 6, 'Bestseller', 'Pure Crinkle Chiffon', 'Resham, Tilla & Sequins', 'Semi-Stitched', 3, 'Dry Clean Only', 720, '["Unstitched","XS","S","M","L","XL","Custom"]', '["Sage Olive","Ivory Gold"]', '["/images/prod-chiffon.jpg","/images/prod-jacquard.jpg"]', '["adan-libas","chiffon","festive"]', 4.9, 64, 148, 1, 1),
  ('p-02', 'ME-RM-204', 'Reet Luxury Embroidered Lawn by Ramsha', 'reet-luxury-lawn-ramsha', 'Ramsha', 'lawn-cotton', 'Breathable combed lawn paired with botanical threadwork, embroidered lace panels, and a flowing digital silk dupatta.', 2399, 3299, 1790, 1280, 8, 38, 8, 'New', 'Swiss Luxury Lawn', 'Thread & Schiffli Embroidery', 'Unstitched', 3, 'Gentle Cold Wash', 540, '["Unstitched","S","M","L","XL"]', '["Moss Sage","Alabaster"]', '["/images/prod-lawn.jpg","/images/prod-chiffon.jpg"]', '["ramsha","lawn","summer"]', 4.8, 52, 119, 1, 1),
  ('p-03', 'ME-NR-309', 'Ballerina Vol-2 Micro Velvet Suit by Nureh', 'ballerina-vol2-nureh', 'Nureh', 'velvet-winter', 'Signature obsidian micro-velvet kameez richly detailed with antique zari motifs, paired with a full-border shawl for winter weddings.', 5999, 7999, 4450, 3200, 4, 14, 5, 'Limited', '9000 Micro Velvet', 'Antique Zari & Dabka', 'Semi-Stitched', 3, 'Dry Clean Only', 1150, '["Unstitched","XS","S","M","L","XL","Custom"]', '["Obsidian Olive","Antique Gold"]', '["/images/hero-1.jpg","/images/hero-2.jpg"]', '["nureh","velvet","winter","wedding"]', 5.0, 41, 87, 1, 1),
  ('p-04', 'ME-AZ-412', 'Luxe Olive Heritage Bridal Lehenga by Azure', 'luxe-bridal-lehenga-azure', 'Azure', 'bridal-lehengas', 'Couture deep olive bridal lehenga handcrafted with zardozi, cutdana, and mirror accents, finished with a double net zari dupatta.', 14999, 21500, 11200, 8200, 2, 6, 4, 'Couture', 'Raw Silk & Soft Net', 'Zardozi, Dabka & Mirror', 'Semi-Stitched', 3, 'Dry Clean Only', 2400, '["XS","S","M","L","XL","Custom"]', '["Deep Olive","Champagne"]', '["/images/hero-2.jpg","/images/hero-1.jpg"]', '["azure","bridal","lehenga"]', 5.0, 29, 46, 1, 1),
  ('p-05', 'ME-CH-515', 'Aghaz-e-Nou Embroidered Lawn Suit by Charizma', 'aghaz-e-nou-charizma', 'Charizma', 'jacquard-chiffon', 'Classic Charizma artistry — woven moss-green jacquard with champagne motif borders and hand-finished chiffon dupatta.', 3199, 4299, 2390, 1740, 6, 19, 6, '-25%', 'Woven Jacquard Lawn', 'Jacquard Weave & Zari', 'Unstitched', 3, 'Dry Clean Recommended', 690, '["Unstitched","S","M","L","XL"]', '["Moss Green","Champagne"]', '["/images/prod-jacquard.jpg","/images/prod-chiffon.jpg"]', '["charizma","jacquard","festive"]', 4.8, 37, 94, 1, 1),
  ('p-06', 'ME-TW-602', 'Farasha Obsidian Organza Designer Saree by Tawakkal', 'farasha-organza-saree-tawakkal', 'Tawakkal', 'sarees', 'Sculptural obsidian black & olive-gold silk organza saree showcasing scalloped embroidered borders and matching unstitched blouse.', 4299, 5999, 3150, 2280, 5, 11, 5, 'New', 'Pure Silk Organza', 'Cutwork & Zari Border', 'Unstitched Blouse', 2, 'Dry Clean Only', 620, '["Free Size (5.5m + 0.8m)"]', '["Obsidian","Olive Gold"]', '["/images/prod-saree.jpg","/images/hero-1.jpg"]', '["tawakkal","saree","evening"]', 4.9, 31, 68, 1, 1),
  ('p-07', 'ME-ALZ-708', 'Coco Tailored Olive Kurti Co-Ord by Al-Zohaib', 'coco-olive-kurti-alzohaib', 'Al-Zohaib', 'kurtis-pret', 'Contemporary dark olive embroidered straight kurti paired with tailored cigarette trousers for elevated everyday and resort wear.', 1899, 2599, 1320, 950, 10, 42, 10, 'Pret', 'Cotton Slub Satin', 'Minimal Thread Embroidery', 'Stitched', 2, 'Cold Hand Wash', 420, '["XS","S","M","L","XL","XXL"]', '["Sage Olive","Charcoal"]', '["/images/prod-lawn.jpg","/images/prod-jacquard.jpg"]', '["al-zohaib","kurti","stitched","pret"]', 4.7, 73, 184, 1, 1),
  ('p-08', 'ME-SD-814', 'Sadabhar Embroidered Festive Salwar Kameez Set', 'sadabhar-festive-salwar-kameez', 'Sadabhar', 'salwar-kameez', 'Rich woven moss-olive and antique bronze salwar kameez ensemble elevated with heritage neckline embroidery and bordered chiffon dupatta.', 3699, 4999, 2750, 2040, 6, 4, 6, 'Low Stock', 'Lawn & Silk Blend', 'Heritage Neck & Hem Embroidery', 'Semi-Stitched', 3, 'Dry Clean Recommended', 740, '["Unstitched","S","M","L","XL","Custom"]', '["Moss Bronze","Muted Olive"]', '["/images/prod-jacquard.jpg","/images/prod-saree.jpg"]', '["sadabhar","salwar-kameez","festive"]', 4.9, 48, 103, 1, 1),
  ('p-09', 'ME-TW-901', 'Nina Semi-Stitched Chiffon Edition by Tawakkal', 'nina-semi-stitched-tawakkal', 'Tawakkal', 'pakistani-suits', 'Graceful semi-stitched luxury chiffon suit crafted with metallic dori accents, embroidered sleeves, and flowing scalloped dupatta.', 3899, 5200, 2890, 2100, 6, 17, 5, 'Trending', 'Premium Chiffon', 'Dori & Sequin Detailing', 'Semi-Stitched', 3, 'Dry Clean Only', 760, '["Unstitched","XS","S","M","L","XL"]', '["Eucalyptus","Obsidian"]', '["/images/prod-chiffon.jpg","/images/prod-saree.jpg"]', '["tawakkal","pakistani-suits","chiffon"]', 4.8, 26, 59, 0, 1),
  ('p-10', 'ME-MR-925', 'Mariyam Signature Velvet Shawl Ensemble', 'mariyam-velvet-shawl-ensemble', 'Mariyam', 'velvet-winter', 'Heirloom winter ensemble blending olive-black jacquard shirt with a plush gold-embroidered velvet shawl.', 4999, 6800, 3690, 2680, 4, 3, 5, 'Low Stock', 'Jacquard & Velvet Shawl', 'Zari Kashmiri Border', 'Unstitched', 3, 'Dry Clean Only', 1080, '["Unstitched","S","M","L","XL"]', '["Forest Black","Antique Brass"]', '["/images/hero-1.jpg","/images/prod-saree.jpg"]', '["mariyam","velvet","shawl"]', 4.9, 18, 41, 0, 1);

INSERT OR IGNORE INTO coupons (id, code, type, value, min_order, max_discount, usage_limit, used_count, applies_to, expires_at, active) VALUES
  ('cp-1', 'MEERA10', 'percent', 10, 2500, 1500, 500, 42, 'all', '2027-06-30', 1),
  ('cp-2', 'EXPORT15', 'percent', 15, 25000, 10000, 200, 18, 'wholesale', '2027-12-31', 1),
  ('cp-3', 'FIRST500', 'fixed', 500, 3999, 500, 300, 67, 'retail', '2027-04-30', 1);

INSERT OR IGNORE INTO customers (id, name, phone, email, city, country, address, tier, order_count, total_spent) VALUES
  ('cust-1', 'Ayesha Shaikh', '+91 98250 11223', 'ayesha.s@example.com', 'Surat', 'India', 'Adajan Patiya, Surat, Gujarat', 'vip', 5, 24800),
  ('cust-2', 'Farhan Siddiqui', '+971 50 443 8821', 'farhan@gulfboutique.ae', 'Dubai', 'UAE', 'Deira Textile Souk, Dubai', 'wholesale', 4, 148500),
  ('cust-3', 'Sana Mirza', '+44 7700 900123', 'sana.london@example.co.uk', 'London', 'UK', 'Southall Broadway, London', 'vip', 3, 42600),
  ('cust-4', 'Zoya Khan', '+91 99201 77812', 'zoya.k@example.com', 'Mumbai', 'India', 'Bandra West, Mumbai', 'retail', 2, 7398);

INSERT OR IGNORE INTO orders (id, order_number, customer_id, customer_name, customer_phone, customer_email, customer_city, customer_country, address, order_type, currency, subtotal, discount_amount, coupon_code, shipping_amount, tax_amount, total_amount, status, payment_method, payment_status, courier, tracking_number, items_json, created_at) VALUES
  ('ord-1001', 'ME-2026-1001', 'cust-2', 'Farhan Siddiqui', '+971 50 443 8821', 'farhan@gulfboutique.ae', 'Dubai', 'UAE', 'Deira Textile Souk, Dubai', 'wholesale', 'AED', 53000, 7950, 'EXPORT15', 1800, 0, 46850, 'shipped', 'bank_transfer', 'paid', 'DHL Express', 'DHL884210942', '[{"product_id":"p-01","name":"Janira Semi-Stitched Fancy Chiffon by Adan Libas","qty":20,"price":2650,"size":"Unstitched"}]', datetime('now','-1 day')),
  ('ord-1002', 'ME-2026-1002', 'cust-1', 'Ayesha Shaikh', '+91 98250 11223', 'ayesha.s@example.com', 'Surat', 'India', 'Adajan Patiya, Surat, Gujarat', 'retail', 'INR', 14999, 1500, 'MEERA10', 0, 675, 14174, 'delivered', 'upi', 'paid', 'BlueDart', 'BD9901234', '[{"product_id":"p-04","name":"Luxe Olive Heritage Bridal Lehenga by Azure","qty":1,"price":14999,"size":"M"}]', datetime('now','-2 day')),
  ('ord-1003', 'ME-2026-1003', 'cust-3', 'Sana Mirza', '+44 7700 900123', 'sana.london@example.co.uk', 'London', 'UK', 'Southall Broadway, London', 'retail', 'GBP', 9498, 0, '', 950, 0, 10448, 'confirmed', 'card', 'paid', 'FedEx Priority', '', '[{"product_id":"p-03","name":"Ballerina Vol-2 Micro Velvet Suit by Nureh","qty":1,"price":5999,"size":"L"},{"product_id":"p-01","name":"Janira Semi-Stitched Fancy Chiffon by Adan Libas","qty":1,"price":3499,"size":"L"}]', datetime('now','-3 day')),
  ('ord-1004', 'ME-2026-1004', 'cust-4', 'Zoya Khan', '+91 99201 77812', 'zoya.k@example.com', 'Mumbai', 'India', 'Bandra West, Mumbai', 'retail', 'INR', 4299, 500, 'FIRST500', 0, 190, 3989, 'pending', 'cod', 'cod', '', '', '[{"product_id":"p-06","name":"Farasha Obsidian Organza Designer Saree by Tawakkal","qty":1,"price":4299,"size":"Free Size"}]', datetime('now','-5 hours'));

INSERT OR IGNORE INTO inquiries (id, company_name, contact_name, phone, email, country, product_name, quantity, budget, message, status, created_at) VALUES
  ('inq-1', 'Al-Noor Couture LLC', 'Maryam Rashid', '+971 55 882 1044', 'buying@alnoorcouture.ae', 'UAE', 'Janira & Reet Full Catalogue Sets', 120, '₹2.5L – ₹3.5L', 'Looking for full stitched + unstitched sets with DHL air shipping to Dubai before Eid.', 'quoted', datetime('now','-6 hours')),
  ('inq-2', 'Leicester Ethnic Studio', 'Hina Patel', '+44 7911 223344', 'orders@leicesterethnic.co.uk', 'UK', 'Bridal Lehengas & Velvet Winter Collection', 35, '₹2.8L+', 'Interested in exclusive UK boutique distribution with custom sleeve lining options.', 'new', datetime('now','-2 hours')),
  ('inq-3', 'Heritage Threads Toronto', 'Rohan Mehta', '+1 416 555 0198', 'rohan@heritagethreads.ca', 'Canada', 'Ramsha & Charizma Luxury Lawn Sets', 80, '₹1.6L', 'Need wholesale rate card and video preview of latest catalog fabrics.', 'negotiating', datetime('now','-2 day'));

INSERT OR IGNORE INTO activity_logs (id, actor, action, entity, entity_id, details, created_at) VALUES
  ('log-1', 'Admin', 'created', 'order', 'ME-2026-1001', 'Wholesale DHL export order confirmed for Farhan Siddiqui (Dubai)', datetime('now','-1 day')),
  ('log-2', 'Admin', 'updated', 'product', 'ME-SD-814', 'Low stock threshold triggered (4 remaining)', datetime('now','-12 hours')),
  ('log-3', 'Admin', 'created', 'inquiry', 'inq-2', 'New UK B2B export inquiry from Leicester Ethnic Studio', datetime('now','-2 hours'));

INSERT OR IGNORE INTO reels (id, title, caption, instagram_url, poster_url, views, likes, tag, product_id, active, sort_order) VALUES
  ('reel-1', 'Janira Chiffon Drape', 'Adan Libas sheer sage-olive embroidery up close in daylight.', 'https://www.instagram.com/pakistanisuits_wholesaler/reels/', '/images/prod-chiffon.jpg', '48.2K', '3.9K', 'Trending', 'p-01', 1, 1),
  ('reel-2', 'Bridal Velvet Reveal', 'Antique zari & dabka heirloom craftsmanship direct from Surat.', 'https://www.instagram.com/pakistanisuits_wholesaler/reels/', '/images/hero-2.jpg', '84.5K', '7.1K', 'Bridal', 'p-04', 1, 2),
  ('reel-3', 'Reet Lawn Unpacking', 'Fresh sealed Ramsha summer catalog sets ready for export.', 'https://www.instagram.com/pakistanisuits_wholesaler/reels/', '/images/prod-lawn.jpg', '31.8K', '2.4K', 'New Drop', 'p-02', 1, 3),
  ('reel-4', 'Organza Saree Movement', 'Obsidian & olive-gold Tawakkal evening saree styling.', 'https://www.instagram.com/pakistanisuits_wholesaler/reels/', '/images/prod-saree.jpg', '62.0K', '5.3K', 'Bestseller', 'p-06', 1, 4),
  ('reel-5', 'Woven Jacquard Edit', 'Charizma festive moss-green jacquard fabric inspection.', 'https://www.instagram.com/pakistanisuits_wholesaler/reels/', '/images/prod-jacquard.jpg', '27.4K', '1.9K', 'Wholesale', 'p-05', 1, 5),
  ('reel-6', 'Winter Velvet Shawl', 'Nureh 9000 micro-velvet suite dispatch to Dubai & London.', 'https://www.instagram.com/pakistanisuits_wholesaler/reels/', '/images/hero-1.jpg', '53.6K', '4.2K', 'Export', 'p-03', 1, 6);
