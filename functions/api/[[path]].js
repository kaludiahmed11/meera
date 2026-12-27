/**
 * MEERA ENTERPRISE — Cloudflare Pages Functions API (Workers + D1 + R2)
 * Handles: /api/*
 * Zero external dependencies — uses native Web Crypto API for HMAC-SHA256 JWT
 * and SHA-256 salted password verification.
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...CORS_HEADERS },
  })
}

function uid(prefix = 'id') {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`
}

function safeParse(str, fallback) {
  if (!str) return fallback
  if (typeof str !== 'string') return str
  try { return JSON.parse(str) } catch { return fallback }
}

function formatProduct(row) {
  if (!row) return null
  return {
    ...row,
    active: Boolean(row.active),
    featured: Boolean(row.featured),
    sizes: safeParse(row.sizes_json, []),
    colors: safeParse(row.colors_json, []),
    images: safeParse(row.images_json, []),
    tags: safeParse(row.tags_json, []),
  }
}

function formatOrder(row) {
  if (!row) return null
  return { ...row, items: safeParse(row.items_json, []) }
}

function formatSettings(row) {
  if (!row) return null
  return {
    ...row,
    rates: safeParse(row.rates_json, { INR: 1, USD: 0.0119, GBP: 0.0094, AED: 0.0437 }),
    cod_enabled: Boolean(row.cod_enabled),
    wholesale_enabled: Boolean(row.wholesale_enabled),
  }
}

// ── Minimal HMAC-SHA256 JWT via Web Crypto ────────────────────────────
async function hmacSign(message, secret) {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message))
  return btoa(String.fromCharCode(...new Uint8Array(sig)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function b64urlEncode(obj) {
  return btoa(JSON.stringify(obj))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function b64urlDecode(str) {
  const pad = str.replace(/-/g, '+').replace(/_/g, '/')
  return JSON.parse(atob(pad + '='.repeat((4 - pad.length % 4) % 4)))
}

async function createToken(payload, secret) {
  const header = b64urlEncode({ alg: 'HS256', typ: 'JWT' })
  const body = b64urlEncode({ ...payload, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7 })
  const sig = await hmacSign(`${header}.${body}`, secret)
  return `${header}.${body}.${sig}`
}

async function verifyAuth(request, env) {
  const auth = request.headers.get('Authorization') || ''
  if (!auth.startsWith('Bearer ')) return null
  const token = auth.slice(7)
  const parts = token.split('.')
  if (parts.length !== 3) return null
  const secret = env.JWT_SECRET || 'dev-local-meera-secret-change-in-production'
  const expected = await hmacSign(`${parts[0]}.${parts[1]}`, secret)
  if (expected !== parts[2]) return null
  const payload = b64urlDecode(parts[1])
  if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null
  return payload
}

async function hashPassword(password) {
  const enc = new TextEncoder()
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(`meera:${password}`))
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('')
}

async function logActivity(db, actor, action, entity, entityId, details) {
  try {
    await db.prepare(
      'INSERT INTO activity_logs (id, actor, action, entity, entity_id, details) VALUES (?, ?, ?, ?, ?, ?)'
    ).bind(uid('log'), actor || 'Admin', action, entity, entityId || '', details || '').run()
  } catch { /* non-blocking */ }
}

// ── Main Request Router ───────────────────────────────────────────────
export async function onRequest(context) {
  const { request, env, params } = context
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS })
  }

  const segments = params.path || []
  const path = '/' + (Array.isArray(segments) ? segments.join('/') : segments)
  const url = new URL(request.url)
  const method = request.method
  const db = env.DB

  // Health & mode detection
  if (path === '/health') {
    return json({
      ok: true,
      runtime: 'cloudflare-pages-functions',
      d1: Boolean(env.DB),
      r2: Boolean(env.BUCKET),
      timestamp: new Date().toISOString(),
    })
  }

  // Serve R2 uploaded media directly via /api/media/<key>
  if (path.startsWith('/media/') && method === 'GET') {
    if (!env.BUCKET) return json({ error: 'R2 bucket not bound' }, 503)
    const key = path.slice('/media/'.length)
    const obj = await env.BUCKET.get(key)
    if (!obj) return new Response('Not found', { status: 404, headers: CORS_HEADERS })
    const headers = new Headers(CORS_HEADERS)
    obj.writeHttpMetadata(headers)
    headers.set('Cache-Control', 'public, max-age=31536000, immutable')
    return new Response(obj.body, { headers })
  }

  if (!db) {
    return json({ error: 'Cloudflare D1 database not bound. Check wrangler.toml.' }, 503)
  }

  try {
    // ── AUTH ──────────────────────────────────────────────────────────
    if (path === '/auth/login' && method === 'POST') {
      const { email, password } = await request.json()
      const adminEmail = (env.ADMIN_EMAIL || 'admin@meeraexport.com').toLowerCase()
      const inputEmail = String(email || '').toLowerCase().trim()
      const secret = env.JWT_SECRET || 'dev-local-meera-secret-change-in-production'

      // Check D1 admin_users table first, fallback to env ADMIN_PASSWORD / default bootstrap
      const existing = await db.prepare('SELECT * FROM admin_users WHERE lower(email) = ?').bind(inputEmail).first()
      let valid = false
      let user = { id: 'admin-owner', email: adminEmail, name: 'Meera Admin', role: 'owner' }

      if (existing) {
        const hash = await hashPassword(password || '')
        valid = hash === existing.password_hash
        user = { id: existing.id, email: existing.email, name: existing.name, role: existing.role }
      } else if (inputEmail === adminEmail) {
        const expectedPass = env.ADMIN_PASSWORD || 'meera2026'
        valid = password === expectedPass
      }

      if (!valid) return json({ error: 'Invalid credentials' }, 401)
      const token = await createToken(user, secret)
      await logActivity(db, user.name, 'login', 'auth', user.id, `Signed in from ${inputEmail}`)
      return json({ token, user })
    }

    if (path === '/auth/me' && method === 'GET') {
      const user = await verifyAuth(request, env)
      if (!user) return json({ error: 'Unauthorized' }, 401)
      return json({ user })
    }

    // ── PUBLIC READ ENDPOINTS ─────────────────────────────────────────
    if (path === '/products' && method === 'GET') {
      const category = url.searchParams.get('category')
      const brand = url.searchParams.get('brand')
      const search = url.searchParams.get('search')
      const includeAll = url.searchParams.get('all') === '1'
      const clauses = []
      const binds = []
      if (!includeAll) { clauses.push('active = 1') }
      if (category && category !== 'all') { clauses.push('category = ?'); binds.push(category) }
      if (brand && brand !== 'all') { clauses.push('brand = ?'); binds.push(brand) }
      if (search) {
        clauses.push('(name LIKE ? OR brand LIKE ? OR sku LIKE ? OR fabric LIKE ?)')
        const like = `%${search}%`
        binds.push(like, like, like, like)
      }
      const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : ''
      const { results } = await db.prepare(`SELECT * FROM products ${where} ORDER BY featured DESC, created_at DESC`).bind(...binds).all()
      return json({ data: (results || []).map(formatProduct) })
    }

    if (path.startsWith('/products/') && method === 'GET') {
      const id = path.split('/')[2]
      const row = await db.prepare('SELECT * FROM products WHERE id = ? OR slug = ?').bind(id, id).first()
      if (!row) return json({ error: 'Product not found' }, 404)
      return json({ data: formatProduct(row) })
    }

    if (path === '/categories' && method === 'GET') {
      const { results } = await db.prepare('SELECT * FROM categories ORDER BY sort_order ASC, name ASC').all()
      return json({ data: results || [] })
    }

    if (path === '/brands' && method === 'GET') {
      const { results } = await db.prepare('SELECT * FROM brands ORDER BY sort_order ASC, name ASC').all()
      return json({ data: results || [] })
    }

    if (path === '/hero-slides' && method === 'GET') {
      const all = url.searchParams.get('all') === '1'
      const sql = all ? 'SELECT * FROM hero_slides ORDER BY sort_order ASC' : 'SELECT * FROM hero_slides WHERE active = 1 ORDER BY sort_order ASC'
      const { results } = await db.prepare(sql).all()
      return json({ data: (results || []).map(r => ({ ...r, active: Boolean(r.active) })) })
    }

    if (path === '/reels' && method === 'GET') {
      const all = url.searchParams.get('all') === '1'
      const sql = all ? 'SELECT * FROM reels ORDER BY sort_order ASC, created_at DESC' : 'SELECT * FROM reels WHERE active = 1 ORDER BY sort_order ASC, created_at DESC'
      const { results } = await db.prepare(sql).all()
      return json({ data: (results || []).map(r => ({ ...r, active: Boolean(r.active) })) })
    }

    if (path === '/settings' && method === 'GET') {
      const row = await db.prepare('SELECT * FROM settings WHERE id = 1').first()
      return json({ data: formatSettings(row) })
    }

    if (path === '/coupons/validate' && method === 'POST') {
      const { code, subtotal = 0, order_type = 'retail' } = await request.json()
      const row = await db.prepare('SELECT * FROM coupons WHERE upper(code) = ? AND active = 1').bind(String(code || '').toUpperCase().trim()).first()
      if (!row) return json({ error: 'Invalid or inactive coupon code' }, 404)
      if (row.expires_at && row.expires_at < new Date().toISOString().slice(0, 10)) {
        return json({ error: 'This coupon has expired' }, 400)
      }
      if (row.usage_limit && row.used_count >= row.usage_limit) {
        return json({ error: 'Coupon usage limit reached' }, 400)
      }
      if (row.applies_to !== 'all' && row.applies_to !== order_type) {
        return json({ error: `Valid only for ${row.applies_to} orders` }, 400)
      }
      if (Number(subtotal) < Number(row.min_order || 0)) {
        return json({ error: `Minimum order ₹${row.min_order} required` }, 400)
      }
      let discount = row.type === 'percent' ? (Number(subtotal) * Number(row.value)) / 100 : Number(row.value)
      if (row.max_discount) discount = Math.min(discount, Number(row.max_discount))
      return json({ data: { code: row.code, discount: Math.round(discount), type: row.type, value: row.value } })
    }

    // Public Order Submission
    if (path === '/orders' && method === 'POST') {
      const body = await request.json()
      const id = uid('ord')
      const orderNumber = `ME-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`
      const itemsJson = JSON.stringify(body.items || [])

      // Upsert customer record automatically
      let customerId = null
      if (body.customer_phone) {
        const existingCust = await db.prepare('SELECT id FROM customers WHERE phone = ?').bind(body.customer_phone).first()
        if (existingCust) {
          customerId = existingCust.id
          await db.prepare(
            "UPDATE customers SET order_count = order_count + 1, total_spent = total_spent + ?, updated_at = datetime('now') WHERE id = ?"
          ).bind(Number(body.total_amount || 0), customerId).run()
        } else {
          customerId = uid('cust')
          await db.prepare(
            'INSERT INTO customers (id, name, phone, email, city, country, address, tier, order_count, total_spent) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)'
          ).bind(
            customerId, body.customer_name, body.customer_phone, body.customer_email || '',
            body.customer_city || '', body.customer_country || 'India', body.address || '',
            body.order_type === 'wholesale' ? 'wholesale' : 'retail', Number(body.total_amount || 0)
          ).run()
        }
      }

      await db.prepare(`
        INSERT INTO orders (id, order_number, customer_id, customer_name, customer_phone, customer_email, customer_city, customer_country, address, order_type, currency, subtotal, discount_amount, coupon_code, shipping_amount, tax_amount, total_amount, status, payment_method, payment_status, notes, items_json)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?)
      `).bind(
        id, orderNumber, customerId, body.customer_name, body.customer_phone || '', body.customer_email || '',
        body.customer_city || '', body.customer_country || 'India', body.address || '',
        body.order_type || 'retail', body.currency || 'INR',
        Number(body.subtotal || 0), Number(body.discount_amount || 0), body.coupon_code || '',
        Number(body.shipping_amount || 0), Number(body.tax_amount || 0), Number(body.total_amount || 0),
        body.payment_method || 'whatsapp', body.payment_method === 'cod' ? 'cod' : 'unpaid',
        body.notes || '', itemsJson
      ).run()

      // Decrement product stock & increment sales_count
      for (const item of body.items || []) {
        if (item.product_id) {
          await db.prepare(
            "UPDATE products SET stock = MAX(0, stock - ?), sales_count = sales_count + ?, updated_at = datetime('now') WHERE id = ?"
          ).bind(Number(item.qty || 1), Number(item.qty || 1), item.product_id).run()
        }
      }

      if (body.coupon_code) {
        await db.prepare('UPDATE coupons SET used_count = used_count + 1 WHERE upper(code) = ?')
          .bind(String(body.coupon_code).toUpperCase()).run()
      }

      await logActivity(db, 'Storefront', 'created', 'order', orderNumber, `${body.order_type} order placed by ${body.customer_name}`)
      return json({ data: { id, order_number: orderNumber, ...body, status: 'pending' } }, 201)
    }

    // Public B2B / Export Inquiry Submission
    if (path === '/inquiries' && method === 'POST') {
      const b = await request.json()
      const id = uid('inq')
      await db.prepare(
        'INSERT INTO inquiries (id, company_name, contact_name, phone, email, country, product_name, quantity, budget, message, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, "new")'
      ).bind(id, b.company_name || '', b.contact_name, b.phone || '', b.email || '', b.country || 'India', b.product_name || '', Number(b.quantity || 10), b.budget || '', b.message || '').run()
      await logActivity(db, 'Storefront', 'created', 'inquiry', id, `B2B quote from ${b.company_name || b.contact_name} (${b.country || 'Global'})`)
      return json({ data: { id, ...b, status: 'new' } }, 201)
    }

    // ── PROTECTED ADMIN ROUTES ────────────────────────────────────────
    const admin = await verifyAuth(request, env)
    if (!admin) return json({ error: 'Authentication required' }, 401)

    // Analytics Dashboard Bundle
    if (path === '/analytics' && method === 'GET') {
      const [orders, products, customers, inquiries, logs] = await Promise.all([
        db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all(),
        db.prepare('SELECT * FROM products ORDER BY sales_count DESC').all(),
        db.prepare('SELECT * FROM customers ORDER BY total_spent DESC').all(),
        db.prepare('SELECT * FROM inquiries ORDER BY created_at DESC').all(),
        db.prepare('SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 30').all(),
      ])
      return json({
        orders: (orders.results || []).map(formatOrder),
        products: (products.results || []).map(formatProduct),
        customers: customers.results || [],
        inquiries: inquiries.results || [],
        logs: logs.results || [],
      })
    }

    // Upload image to Cloudflare R2
    if (path === '/upload' && method === 'POST') {
      if (!env.BUCKET) return json({ error: 'Cloudflare R2 bucket (BUCKET) is not configured' }, 503)
      const formData = await request.formData()
      const file = formData.get('file')
      const folder = String(formData.get('folder') || 'products').replace(/[^a-z0-9-_]/gi, '')
      if (!file || typeof file === 'string') return json({ error: 'No file provided' }, 400)
      const ext = (file.name.split('.').pop() || 'png').toLowerCase()
      const key = `${folder}/${Date.now()}-${crypto.randomUUID().slice(0, 6)}.${ext}`
      await env.BUCKET.put(key, await file.arrayBuffer(), {
        httpMetadata: { contentType: file.type || 'image/png' },
      })
      const publicUrl = env.R2_PUBLIC_URL ? `${env.R2_PUBLIC_URL.replace(/\/$/, '')}/${key}` : `/api/media/${key}`
      await logActivity(db, admin.name, 'uploaded', 'media', key, `Uploaded ${file.name} to R2`)
      return json({ url: publicUrl, key }, 201)
    }

    // Products Admin CRUD
    if (path === '/products' && method === 'POST') {
      const b = await request.json()
      const id = b.id || uid('p')
      const sku = b.sku || `ME-${Math.floor(1000 + Math.random() * 9000)}`
      await db.prepare(`
        INSERT INTO products (id, sku, name, slug, brand, category, description, price, original_price, wholesale_price, cost_price, moq, stock, low_stock_threshold, badge, fabric, work_type, stitch_type, pieces, care, weight_grams, sizes_json, colors_json, images_json, tags_json, featured, active, whatsapp_msg)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        id, sku, b.name, b.slug || sku.toLowerCase(), b.brand || 'Meera Couture', b.category || 'pakistani-suits',
        b.description || '', Number(b.price || 0), b.original_price ? Number(b.original_price) : null,
        b.wholesale_price ? Number(b.wholesale_price) : null, b.cost_price ? Number(b.cost_price) : null,
        Number(b.moq || 1), Number(b.stock || 0), Number(b.low_stock_threshold || 5),
        b.badge || '', b.fabric || '', b.work_type || '', b.stitch_type || 'Unstitched',
        Number(b.pieces || 3), b.care || 'Dry Clean Only', Number(b.weight_grams || 650),
        JSON.stringify(b.sizes || ['Unstitched', 'S', 'M', 'L', 'XL']),
        JSON.stringify(b.colors || []), JSON.stringify(b.images || []), JSON.stringify(b.tags || []),
        b.featured ? 1 : 0, b.active === false ? 0 : 1, b.whatsapp_msg || b.name
      ).run()
      await logActivity(db, admin.name, 'created', 'product', sku, `Added "${b.name}"`)
      const created = await db.prepare('SELECT * FROM products WHERE id = ?').bind(id).first()
      return json({ data: formatProduct(created) }, 201)
    }

    if (path.startsWith('/products/') && (method === 'PUT' || method === 'PATCH')) {
      const id = path.split('/')[2]
      const existing = await db.prepare('SELECT * FROM products WHERE id = ?').bind(id).first()
      if (!existing) return json({ error: 'Not found' }, 404)
      const b = await request.json()
      const merged = { ...formatProduct(existing), ...b }
      await db.prepare(`
        UPDATE products SET sku=?, name=?, brand=?, category=?, description=?, price=?, original_price=?, wholesale_price=?, cost_price=?, moq=?, stock=?, low_stock_threshold=?, badge=?, fabric=?, work_type=?, stitch_type=?, pieces=?, care=?, weight_grams=?, sizes_json=?, colors_json=?, images_json=?, tags_json=?, featured=?, active=?, whatsapp_msg=?, updated_at=datetime('now')
        WHERE id=?
      `).bind(
        merged.sku, merged.name, merged.brand, merged.category, merged.description,
        Number(merged.price), merged.original_price ? Number(merged.original_price) : null,
        merged.wholesale_price ? Number(merged.wholesale_price) : null, merged.cost_price ? Number(merged.cost_price) : null,
        Number(merged.moq || 1), Number(merged.stock || 0), Number(merged.low_stock_threshold || 5),
        merged.badge || '', merged.fabric || '', merged.work_type || '', merged.stitch_type || 'Unstitched',
        Number(merged.pieces || 3), merged.care || 'Dry Clean Only', Number(merged.weight_grams || 650),
        JSON.stringify(merged.sizes || []), JSON.stringify(merged.colors || []),
        JSON.stringify(merged.images || []), JSON.stringify(merged.tags || []),
        merged.featured ? 1 : 0, merged.active ? 1 : 0, merged.whatsapp_msg || merged.name, id
      ).run()
      await logActivity(db, admin.name, 'updated', 'product', merged.sku, `Updated "${merged.name}"`)
      const updated = await db.prepare('SELECT * FROM products WHERE id = ?').bind(id).first()
      return json({ data: formatProduct(updated) })
    }

    if (path.startsWith('/products/') && method === 'DELETE') {
      const id = path.split('/')[2]
      await db.prepare('DELETE FROM products WHERE id = ?').bind(id).run()
      await logActivity(db, admin.name, 'deleted', 'product', id, 'Removed product from catalog')
      return json({ ok: true })
    }

    // Orders Admin
    if (path === '/orders' && method === 'GET') {
      const { results } = await db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all()
      return json({ data: (results || []).map(formatOrder) })
    }

    if (path.startsWith('/orders/') && method === 'PATCH') {
      const id = path.split('/')[2]
      const b = await request.json()
      const existing = await db.prepare('SELECT * FROM orders WHERE id = ?').bind(id).first()
      if (!existing) return json({ error: 'Order not found' }, 404)
      await db.prepare(
        "UPDATE orders SET status=?, payment_status=?, courier=?, tracking_number=?, notes=?, updated_at=datetime('now') WHERE id=?"
      ).bind(
        b.status ?? existing.status,
        b.payment_status ?? existing.payment_status,
        b.courier ?? existing.courier,
        b.tracking_number ?? existing.tracking_number,
        b.notes ?? existing.notes,
        id
      ).run()
      await logActivity(db, admin.name, 'updated', 'order', existing.order_number, `Order status → ${b.status ?? existing.status}`)
      const updated = await db.prepare('SELECT * FROM orders WHERE id = ?').bind(id).first()
      return json({ data: formatOrder(updated) })
    }

    // Customers Admin
    if (path === '/customers' && method === 'GET') {
      const { results } = await db.prepare('SELECT * FROM customers ORDER BY total_spent DESC').all()
      return json({ data: results || [] })
    }
    if (path.startsWith('/customers/') && method === 'PATCH') {
      const id = path.split('/')[2]
      const b = await request.json()
      await db.prepare("UPDATE customers SET tier=?, notes=?, updated_at=datetime('now') WHERE id=?")
        .bind(b.tier || 'retail', b.notes || '', id).run()
      await logActivity(db, admin.name, 'updated', 'customer', id, `Updated tier → ${b.tier}`)
      return json({ ok: true })
    }

    // Coupons Admin
    if (path === '/coupons' && method === 'GET') {
      const { results } = await db.prepare('SELECT * FROM coupons ORDER BY created_at DESC').all()
      return json({ data: (results || []).map(r => ({ ...r, active: Boolean(r.active) })) })
    }
    if (path === '/coupons' && method === 'POST') {
      const b = await request.json()
      const id = uid('cp')
      await db.prepare(
        'INSERT INTO coupons (id, code, type, value, min_order, max_discount, usage_limit, applies_to, expires_at, active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(id, String(b.code).toUpperCase().trim(), b.type || 'percent', Number(b.value || 10), Number(b.min_order || 0), b.max_discount ? Number(b.max_discount) : null, b.usage_limit ? Number(b.usage_limit) : null, b.applies_to || 'all', b.expires_at || null, b.active === false ? 0 : 1).run()
      await logActivity(db, admin.name, 'created', 'coupon', b.code, `Created coupon ${b.code}`)
      return json({ data: { id, ...b } }, 201)
    }
    if (path.startsWith('/coupons/') && method === 'PATCH') {
      const id = path.split('/')[2]
      const b = await request.json()
      await db.prepare('UPDATE coupons SET active=? WHERE id=?').bind(b.active ? 1 : 0, id).run()
      return json({ ok: true })
    }
    if (path.startsWith('/coupons/') && method === 'DELETE') {
      await db.prepare('DELETE FROM coupons WHERE id=?').bind(path.split('/')[2]).run()
      return json({ ok: true })
    }

    // Inquiries Admin
    if (path === '/inquiries' && method === 'GET') {
      const { results } = await db.prepare('SELECT * FROM inquiries ORDER BY created_at DESC').all()
      return json({ data: results || [] })
    }
    if (path.startsWith('/inquiries/') && method === 'PATCH') {
      const id = path.split('/')[2]
      const b = await request.json()
      await db.prepare("UPDATE inquiries SET status=?, notes=?, updated_at=datetime('now') WHERE id=?")
        .bind(b.status, b.notes || '', id).run()
      await logActivity(db, admin.name, 'updated', 'inquiry', id, `Status → ${b.status}`)
      return json({ ok: true })
    }

    // Categories & Brands Admin
    if (path === '/categories' && method === 'POST') {
      const b = await request.json()
      const name = String(b.name || '').trim()
      if (!name) return json({ error: 'Category name is required' }, 400)
      const slug = (String(b.slug || name).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')) || uid('cat')
      const id = uid('cat')
      await db.prepare('INSERT INTO categories (id, name, slug, description, image_url, featured, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .bind(id, name, slug, b.description || '', b.image_url || '/images/prod-chiffon.jpg', b.featured ? 1 : 0, Number(b.sort_order || 0)).run()
      await logActivity(db, admin.name, 'created', 'category', slug, `Added category "${name}"`)
      return json({ data: { id, name, slug, ...b } }, 201)
    }
    if (path.startsWith('/categories/') && (method === 'PUT' || method === 'PATCH')) {
      const id = path.split('/')[2]
      const existing = await db.prepare('SELECT * FROM categories WHERE id=?').bind(id).first()
      if (!existing) return json({ error: 'Category not found' }, 404)
      const b = await request.json()
      const name = String(b.name ?? existing.name).trim()
      const slug = (String(b.slug || name).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')) || existing.slug
      await db.prepare('UPDATE categories SET name=?, slug=?, description=?, image_url=?, featured=?, sort_order=? WHERE id=?')
        .bind(name, slug, b.description ?? existing.description, b.image_url ?? existing.image_url, b.featured ?? existing.featured ? 1 : 0, Number(b.sort_order ?? existing.sort_order ?? 0), id).run()
      await logActivity(db, admin.name, 'updated', 'category', slug, `Updated category "${name}"`)
      const updated = await db.prepare('SELECT * FROM categories WHERE id=?').bind(id).first()
      return json({ data: updated })
    }
    if (path.startsWith('/categories/') && method === 'DELETE') {
      await db.prepare('DELETE FROM categories WHERE id=?').bind(path.split('/')[2]).run()
      return json({ ok: true })
    }
    if (path === '/brands' && method === 'POST') {
      const b = await request.json()
      const id = uid('br')
      await db.prepare('INSERT INTO brands (id, name, slug, origin, featured, sort_order) VALUES (?, ?, ?, ?, ?, ?)')
        .bind(id, b.name, b.slug || b.name.toLowerCase().replace(/\s+/g, '-'), b.origin || 'Pakistan', 1, Number(b.sort_order || 0)).run()
      return json({ data: { id, ...b } }, 201)
    }
    if (path.startsWith('/brands/') && method === 'DELETE') {
      await db.prepare('DELETE FROM brands WHERE id=?').bind(path.split('/')[2]).run()
      return json({ ok: true })
    }

    // Hero Slides Admin
    if (path === '/hero-slides' && method === 'POST') {
      const b = await request.json()
      const id = b.id || uid('slide')
      await db.prepare(`
        INSERT INTO hero_slides (id, eyebrow, title, description, btn_text, btn_link, secondary_text, image_url, overlay_opacity, active, sort_order)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET eyebrow=excluded.eyebrow, title=excluded.title, description=excluded.description, btn_text=excluded.btn_text, btn_link=excluded.btn_link, secondary_text=excluded.secondary_text, image_url=excluded.image_url, overlay_opacity=excluded.overlay_opacity, active=excluded.active, sort_order=excluded.sort_order
      `).bind(id, b.eyebrow || '', b.title, b.description || '', b.btn_text || 'Explore Collection', b.btn_link || '/shop', b.secondary_text || 'Export Quote', b.image_url || '', Number(b.overlay_opacity ?? 0.62), b.active === false ? 0 : 1, Number(b.sort_order || 0)).run()
      await logActivity(db, admin.name, 'saved', 'hero_slide', id, `Saved slide "${b.title}"`)
      return json({ data: { id, ...b } })
    }
    if (path.startsWith('/hero-slides/') && method === 'DELETE') {
      await db.prepare('DELETE FROM hero_slides WHERE id=?').bind(path.split('/')[2]).run()
      return json({ ok: true })
    }

    // Instagram Reels Admin
    if (path === '/reels' && method === 'POST') {
      const b = await request.json()
      const id = b.id || uid('reel')
      await db.prepare(`
        INSERT INTO reels (id, title, caption, instagram_url, video_url, poster_url, views, likes, tag, product_id, active, sort_order)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET title=excluded.title, caption=excluded.caption, instagram_url=excluded.instagram_url, video_url=excluded.video_url, poster_url=excluded.poster_url, views=excluded.views, likes=excluded.likes, tag=excluded.tag, product_id=excluded.product_id, active=excluded.active, sort_order=excluded.sort_order
      `).bind(id, b.title, b.caption || '', b.instagram_url || 'https://www.instagram.com/pakistanisuits_wholesaler/reels/', b.video_url || '', b.poster_url || '', b.views || '12K', b.likes || '1K', b.tag || 'Reel', b.product_id || '', b.active === false ? 0 : 1, Number(b.sort_order || 0)).run()
      await logActivity(db, admin.name, 'saved', 'reel', id, `Saved Instagram reel "${b.title}"`)
      return json({ data: { id, ...b } })
    }
    if (path.startsWith('/reels/') && method === 'DELETE') {
      await db.prepare('DELETE FROM reels WHERE id=?').bind(path.split('/')[2]).run()
      return json({ ok: true })
    }

    // Activity Logs
    if (path === '/activity' && method === 'GET') {
      const { results } = await db.prepare('SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 100').all()
      return json({ data: results || [] })
    }

    // Settings Update
    if (path === '/settings' && (method === 'PUT' || method === 'PATCH')) {
      const b = await request.json()
      await db.prepare(`
        UPDATE settings SET store_name=?, tagline=?, email=?, whatsapp=?, secondary_phone=?, instagram=?, address=?, working_hours=?, logo_url=?, announcement=?, whatsapp_group_url=?, gst_percent=?, free_shipping_min=?, shipping_flat=?, rates_json=?, cod_enabled=?, wholesale_enabled=?, updated_at=datetime('now')
        WHERE id=1
      `).bind(
        b.store_name, b.tagline, b.email, b.whatsapp, b.secondary_phone, b.instagram,
        b.address, b.working_hours, b.logo_url, b.announcement, b.whatsapp_group_url,
        Number(b.gst_percent || 0), Number(b.free_shipping_min || 0), Number(b.shipping_flat || 0),
        JSON.stringify(b.rates || { INR: 1, USD: 0.0119, GBP: 0.0094, AED: 0.0437 }),
        b.cod_enabled ? 1 : 0, b.wholesale_enabled ? 1 : 0
      ).run()
      await logActivity(db, admin.name, 'updated', 'settings', '1', 'Updated store & export configuration')
      const updated = await db.prepare('SELECT * FROM settings WHERE id = 1').first()
      return json({ data: formatSettings(updated) })
    }

    return json({ error: `Route not found: ${method} ${path}` }, 404)
  } catch (err) {
    return json({ error: err.message || 'Internal Server Error' }, 500)
  }
}
