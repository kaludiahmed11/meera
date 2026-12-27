/**
 * Dual-mode API engine for Meera Enterprise
 * 1) Production / Wrangler dev: Cloudflare Pages Functions + D1 + R2 (/api/*)
 * 2) Local Vite preview without Wrangler: seamless reactive localStorage fallback
 */
import {
  INITIAL_SETTINGS, INITIAL_CATEGORIES, INITIAL_BRANDS, INITIAL_HERO_SLIDES,
  INITIAL_PRODUCTS, INITIAL_COUPONS, INITIAL_CUSTOMERS, INITIAL_ORDERS,
  INITIAL_INQUIRIES, INITIAL_LOGS, INITIAL_REELS,
} from './localData'

const TOKEN_KEY = 'meera_cf_token'
const DB_KEY = 'meera_enterprise_local_db_v9'

let backendMode = 'detecting' // 'cloudflare' | 'local'
let detectPromise = null

export const getBackendMode = () => backendMode
export const getToken = () => {
  try { return localStorage.getItem(TOKEN_KEY) || '' } catch { return '' }
}
export const setToken = (t) => {
  try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY) } catch { /* ignore */ }
}

function loadLocalDB() {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  const fresh = {
    settings: INITIAL_SETTINGS,
    categories: INITIAL_CATEGORIES,
    brands: INITIAL_BRANDS,
    hero_slides: INITIAL_HERO_SLIDES,
    products: INITIAL_PRODUCTS,
    coupons: INITIAL_COUPONS,
    customers: INITIAL_CUSTOMERS,
    orders: INITIAL_ORDERS,
    inquiries: INITIAL_INQUIRIES,
    logs: INITIAL_LOGS,
    reels: INITIAL_REELS,
  }
  try { localStorage.setItem(DB_KEY, JSON.stringify(fresh)) } catch { /* ignore */ }
  return fresh
}

function saveLocalDB(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db))
  } catch (err) {
    console.error('localStorage save failed:', err)
    throw new Error('Browser storage is full. Please use a smaller/compressed image or connect Cloudflare R2.')
  }
  try { window.dispatchEvent(new Event('meera-db-updated')) } catch { /* ignore */ }
}

function pushLocalLog(db, actor, action, entity, entity_id, details) {
  db.logs = [
    { id: `log-${Date.now()}`, actor, action, entity, entity_id, details, created_at: new Date().toISOString() },
    ...(db.logs || []).slice(0, 99),
  ]
}

export async function detectBackend() {
  if (backendMode !== 'detecting') return backendMode
  if (detectPromise) return detectPromise
  detectPromise = (async () => {
    // Retry /api/health with generous mobile timeout so phones on 4G/5G never falsely fall back to localStorage
    const timeoutMs = 8000
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), timeoutMs)
        const res = await fetch('/api/health', {
          signal: controller.signal,
          cache: 'no-store',
        })
        clearTimeout(timer)
        if (res.ok) {
          const json = await res.json()
          if (json?.runtime === 'cloudflare-pages-functions' && json?.d1) {
            backendMode = 'cloudflare'
            return 'cloudflare'
          }
        }
      } catch {
        /* retry once before falling back */
      }
    }
    // On a real deployed hostname (not localhost), default to cloudflare D1 rather than stale browser storage
    if (typeof window !== 'undefined' && !['localhost', '127.0.0.1'].includes(window.location.hostname)) {
      backendMode = 'cloudflare'
      return 'cloudflare'
    }
    backendMode = 'local'
    return 'local'
  })()
  return detectPromise
}

async function cfFetch(path, options = {}) {
  const token = getToken()
  const headers = { ...(options.headers || {}) }
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }
  if (token) headers['Authorization'] = `Bearer ${token}`
  const res = await fetch(`/api${path}`, { cache: 'no-store', ...options, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`)
  return data
}

async function ensureMode() {
  if (backendMode === 'detecting') await detectBackend()
  return backendMode
}

// ── AUTH ──────────────────────────────────────────────────────────────
export async function loginAdmin(email, password) {
  const mode = await ensureMode()
  if (mode === 'cloudflare') {
    const res = await cfFetch('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
    setToken(res.token)
    return res.user
  }
  const norm = String(email || '').trim().toLowerCase()
  if ((norm === 'admin@meeraexport.com' && password === 'meera2026') || (norm && password.length >= 4)) {
    const user = { id: 'local-owner', email: norm, name: 'Meera Admin', role: 'owner' }
    setToken('local-demo-token')
    localStorage.setItem('meera_local_user', JSON.stringify(user))
    const db = loadLocalDB()
    pushLocalLog(db, user.name, 'login', 'auth', user.id, `Signed in (Local Preview Mode)`)
    saveLocalDB(db)
    return user
  }
  throw new Error('Use admin@meeraexport.com / meera2026')
}

export async function getCurrentAdmin() {
  const token = getToken()
  if (!token) return null
  const mode = await ensureMode()
  if (mode === 'cloudflare') {
    try {
      const res = await cfFetch('/auth/me')
      return res.user
    } catch {
      setToken('')
      return null
    }
  }
  try {
    return JSON.parse(localStorage.getItem('meera_local_user') || 'null')
  } catch {
    return null
  }
}

export function logoutAdmin() {
  setToken('')
  localStorage.removeItem('meera_local_user')
}

// ── SETTINGS ──────────────────────────────────────────────────────────
export async function fetchSettings() {
  const mode = await ensureMode()
  if (mode === 'cloudflare') {
    const res = await cfFetch('/settings')
    return res.data || INITIAL_SETTINGS
  }
  return loadLocalDB().settings
}

export async function saveSettings(data) {
  const mode = await ensureMode()
  if (mode === 'cloudflare') {
    const res = await cfFetch('/settings', { method: 'PUT', body: JSON.stringify(data) })
    return res.data
  }
  const db = loadLocalDB()
  db.settings = { ...db.settings, ...data }
  pushLocalLog(db, 'Admin', 'updated', 'settings', '1', 'Updated store & export configuration')
  saveLocalDB(db)
  return db.settings
}

// ── HERO SLIDES ───────────────────────────────────────────────────────
export async function fetchHeroSlides(all = false) {
  const mode = await ensureMode()
  if (mode === 'cloudflare') {
    const res = await cfFetch(`/hero-slides${all ? '?all=1' : ''}`)
    return res.data || []
  }
  const list = [...loadLocalDB().hero_slides].sort((a, b) => a.sort_order - b.sort_order)
  return all ? list : list.filter(s => s.active)
}

export async function upsertHeroSlide(slide) {
  const mode = await ensureMode()
  if (mode === 'cloudflare') {
    const res = await cfFetch('/hero-slides', { method: 'POST', body: JSON.stringify(slide) })
    return res.data
  }
  const db = loadLocalDB()
  const item = { ...slide, id: slide.id || `slide-${Date.now()}` }
  const idx = db.hero_slides.findIndex(s => s.id === item.id)
  if (idx >= 0) db.hero_slides[idx] = item
  else db.hero_slides.push(item)
  pushLocalLog(db, 'Admin', 'saved', 'hero_slide', item.id, `Saved slide "${item.title}"`)
  saveLocalDB(db)
  return item
}

export async function removeHeroSlide(id) {
  const mode = await ensureMode()
  if (mode === 'cloudflare') return cfFetch(`/hero-slides/${id}`, { method: 'DELETE' })
  const db = loadLocalDB()
  db.hero_slides = db.hero_slides.filter(s => s.id !== id)
  saveLocalDB(db)
  return { ok: true }
}

// ── INSTAGRAM REELS ───────────────────────────────────────────────────
export async function fetchReels(all = false) {
  const mode = await ensureMode()
  if (mode === 'cloudflare') {
    const res = await cfFetch(`/reels${all ? '?all=1' : ''}`)
    return res.data || []
  }
  const db = loadLocalDB()
  const list = [...(db.reels || INITIAL_REELS)].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
  return all ? list : list.filter(r => r.active)
}

export async function upsertReel(reel) {
  const mode = await ensureMode()
  if (mode === 'cloudflare') {
    const res = await cfFetch('/reels', { method: 'POST', body: JSON.stringify(reel) })
    return res.data
  }
  const db = loadLocalDB()
  const list = [...(db.reels || INITIAL_REELS)]
  const item = { ...reel, id: reel.id || `reel-${Date.now()}` }
  const idx = list.findIndex(r => r.id === item.id)
  if (idx >= 0) list[idx] = item
  else list.push(item)
  db.reels = list
  pushLocalLog(db, 'Admin', 'saved', 'reel', item.id, `Saved Instagram reel "${item.title}"`)
  saveLocalDB(db)
  return item
}

export async function removeReel(id) {
  const mode = await ensureMode()
  if (mode === 'cloudflare') return cfFetch(`/reels/${id}`, { method: 'DELETE' })
  const db = loadLocalDB()
  db.reels = (db.reels || INITIAL_REELS).filter(r => r.id !== id)
  saveLocalDB(db)
  return { ok: true }
}

// ── CATEGORIES & BRANDS ───────────────────────────────────────────────
export async function fetchCategories() {
  const mode = await ensureMode()
  if (mode === 'cloudflare') return (await cfFetch('/categories')).data || []
  return [...loadLocalDB().categories].sort((a, b) => a.sort_order - b.sort_order)
}

export async function addCategory(cat) {
  const mode = await ensureMode()
  if (mode === 'cloudflare') return (await cfFetch('/categories', { method: 'POST', body: JSON.stringify(cat) })).data
  const db = loadLocalDB()
  const item = { ...cat, id: `cat-${Date.now()}`, slug: cat.slug || cat.name.toLowerCase().replace(/\s+/g, '-') }
  db.categories.push(item)
  pushLocalLog(db, 'Admin', 'created', 'category', item.slug, `Added category "${item.name}"`)
  saveLocalDB(db)
  return item
}

export async function updateCategory(id, cat) {
  const mode = await ensureMode()
  if (mode === 'cloudflare') {
    return (await cfFetch(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(cat) })).data
  }
  const db = loadLocalDB()
  const idx = db.categories.findIndex(c => c.id === id)
  if (idx >= 0) {
    db.categories[idx] = { ...db.categories[idx], ...cat }
    pushLocalLog(db, 'Admin', 'updated', 'category', db.categories[idx].slug || id, `Updated category "${db.categories[idx].name}"`)
    saveLocalDB(db)
    return db.categories[idx]
  }
  return null
}

export async function removeCategory(id) {
  const mode = await ensureMode()
  if (mode === 'cloudflare') return cfFetch(`/categories/${id}`, { method: 'DELETE' })
  const db = loadLocalDB()
  db.categories = db.categories.filter(c => c.id !== id)
  saveLocalDB(db)
  return { ok: true }
}

export async function fetchBrands() {
  const mode = await ensureMode()
  if (mode === 'cloudflare') return (await cfFetch('/brands')).data || []
  return [...loadLocalDB().brands].sort((a, b) => a.sort_order - b.sort_order)
}

export async function addBrand(brand) {
  const mode = await ensureMode()
  if (mode === 'cloudflare') return (await cfFetch('/brands', { method: 'POST', body: JSON.stringify(brand) })).data
  const db = loadLocalDB()
  const item = { ...brand, id: `br-${Date.now()}`, slug: brand.name.toLowerCase().replace(/\s+/g, '-') }
  db.brands.push(item)
  pushLocalLog(db, 'Admin', 'created', 'brand', item.slug, `Added designer house "${item.name}"`)
  saveLocalDB(db)
  return item
}

export async function removeBrand(id) {
  const mode = await ensureMode()
  if (mode === 'cloudflare') return cfFetch(`/brands/${id}`, { method: 'DELETE' })
  const db = loadLocalDB()
  db.brands = db.brands.filter(b => b.id !== id)
  saveLocalDB(db)
  return { ok: true }
}

// ── PRODUCTS ──────────────────────────────────────────────────────────
export async function fetchProducts({ all = false, category, brand, search } = {}) {
  const mode = await ensureMode()
  if (mode === 'cloudflare') {
    const qs = new URLSearchParams()
    if (all) qs.set('all', '1')
    if (category && category !== 'all') qs.set('category', category)
    if (brand && brand !== 'all') qs.set('brand', brand)
    if (search) qs.set('search', search)
    return (await cfFetch(`/products?${qs.toString()}`)).data || []
  }
  let list = [...loadLocalDB().products]
  if (!all) list = list.filter(p => p.active)
  if (category && category !== 'all') list = list.filter(p => p.category === category)
  if (brand && brand !== 'all') list = list.filter(p => p.brand === brand)
  if (search) {
    const q = search.toLowerCase()
    list = list.filter(p =>
      p.name.toLowerCase().includes(q) ||
      (p.brand || '').toLowerCase().includes(q) ||
      (p.sku || '').toLowerCase().includes(q) ||
      (p.fabric || '').toLowerCase().includes(q)
    )
  }
  return list
}

export async function fetchProductById(id) {
  const mode = await ensureMode()
  if (mode === 'cloudflare') return (await cfFetch(`/products/${id}`)).data
  return loadLocalDB().products.find(p => p.id === id || p.slug === id) || null
}

export async function saveProduct(product) {
  const mode = await ensureMode()
  const isEdit = Boolean(product.id)
  if (mode === 'cloudflare') {
    const res = await cfFetch(isEdit ? `/products/${product.id}` : '/products', {
      method: isEdit ? 'PUT' : 'POST',
      body: JSON.stringify(product),
    })
    return res.data
  }
  const db = loadLocalDB()
  if (isEdit) {
    const idx = db.products.findIndex(p => p.id === product.id)
    if (idx >= 0) db.products[idx] = { ...db.products[idx], ...product, updated_at: new Date().toISOString() }
    pushLocalLog(db, 'Admin', 'updated', 'product', product.sku || product.id, `Updated "${product.name}"`)
    saveLocalDB(db)
    return db.products[idx]
  }
  const item = {
    ...product,
    id: `p-${Date.now()}`,
    sku: product.sku || `ME-${Math.floor(1000 + Math.random() * 9000)}`,
    rating: 4.9,
    reviews_count: 1,
    sales_count: 0,
    created_at: new Date().toISOString(),
  }
  db.products.unshift(item)
  pushLocalLog(db, 'Admin', 'created', 'product', item.sku, `Added "${item.name}"`)
  saveLocalDB(db)
  return item
}

export async function removeProduct(id) {
  const mode = await ensureMode()
  if (mode === 'cloudflare') return cfFetch(`/products/${id}`, { method: 'DELETE' })
  const db = loadLocalDB()
  const prod = db.products.find(p => p.id === id)
  db.products = db.products.filter(p => p.id !== id)
  pushLocalLog(db, 'Admin', 'deleted', 'product', prod?.sku || id, `Deleted "${prod?.name || id}"`)
  saveLocalDB(db)
  return { ok: true }
}

// ── COUPONS ───────────────────────────────────────────────────────────
export async function validateCoupon(code, subtotal, order_type = 'retail') {
  const mode = await ensureMode()
  if (mode === 'cloudflare') {
    return (await cfFetch('/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code, subtotal, order_type }),
    })).data
  }
  const norm = String(code || '').toUpperCase().trim()
  const c = loadLocalDB().coupons.find(x => x.code.toUpperCase() === norm && x.active)
  if (!c) throw new Error('Invalid or inactive coupon code')
  if (c.expires_at && c.expires_at < new Date().toISOString().slice(0, 10)) throw new Error('Coupon has expired')
  if (c.usage_limit && c.used_count >= c.usage_limit) throw new Error('Usage limit reached')
  if (c.applies_to !== 'all' && c.applies_to !== order_type) throw new Error(`Valid only for ${c.applies_to} orders`)
  if (Number(subtotal) < Number(c.min_order || 0)) throw new Error(`Minimum order ₹${c.min_order} required`)
  let discount = c.type === 'percent' ? (subtotal * c.value) / 100 : c.value
  if (c.max_discount) discount = Math.min(discount, c.max_discount)
  return { code: c.code, discount: Math.round(discount), type: c.type, value: c.value }
}

export async function fetchCoupons() {
  const mode = await ensureMode()
  if (mode === 'cloudflare') return (await cfFetch('/coupons')).data || []
  return loadLocalDB().coupons
}

export async function addCoupon(coupon) {
  const mode = await ensureMode()
  if (mode === 'cloudflare') return (await cfFetch('/coupons', { method: 'POST', body: JSON.stringify(coupon) })).data
  const db = loadLocalDB()
  const item = { ...coupon, id: `cp-${Date.now()}`, code: coupon.code.toUpperCase().trim(), used_count: 0, active: true }
  db.coupons.unshift(item)
  pushLocalLog(db, 'Admin', 'created', 'coupon', item.code, `Created coupon ${item.code}`)
  saveLocalDB(db)
  return item
}

export async function toggleCoupon(id, active) {
  const mode = await ensureMode()
  if (mode === 'cloudflare') return cfFetch(`/coupons/${id}`, { method: 'PATCH', body: JSON.stringify({ active }) })
  const db = loadLocalDB()
  const c = db.coupons.find(x => x.id === id)
  if (c) c.active = active
  saveLocalDB(db)
  return { ok: true }
}

export async function removeCoupon(id) {
  const mode = await ensureMode()
  if (mode === 'cloudflare') return cfFetch(`/coupons/${id}`, { method: 'DELETE' })
  const db = loadLocalDB()
  db.coupons = db.coupons.filter(c => c.id !== id)
  saveLocalDB(db)
  return { ok: true }
}

// ── ORDERS ────────────────────────────────────────────────────────────
export async function submitOrder(orderPayload) {
  const mode = await ensureMode()
  if (mode === 'cloudflare') return (await cfFetch('/orders', { method: 'POST', body: JSON.stringify(orderPayload) })).data
  const db = loadLocalDB()
  const order_number = `ME-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`
  const order = {
    id: `ord-${Date.now()}`,
    order_number,
    ...orderPayload,
    status: 'pending',
    payment_status: orderPayload.payment_method === 'cod' ? 'cod' : 'unpaid',
    courier: '',
    tracking_number: '',
    created_at: new Date().toISOString(),
  }
  db.orders.unshift(order)
  // Auto upsert customer
  if (orderPayload.customer_phone) {
    const cust = db.customers.find(c => c.phone === orderPayload.customer_phone)
    if (cust) {
      cust.order_count += 1
      cust.total_spent += Number(orderPayload.total_amount || 0)
    } else {
      db.customers.unshift({
        id: `cust-${Date.now()}`,
        name: orderPayload.customer_name,
        phone: orderPayload.customer_phone,
        email: orderPayload.customer_email || '',
        city: orderPayload.customer_city || '',
        country: orderPayload.customer_country || 'India',
        address: orderPayload.address || '',
        tier: orderPayload.order_type === 'wholesale' ? 'wholesale' : 'retail',
        order_count: 1,
        total_spent: Number(orderPayload.total_amount || 0),
        notes: '',
        created_at: new Date().toISOString(),
      })
    }
  }
  // Decrement stock
  for (const item of orderPayload.items || []) {
    const p = db.products.find(x => x.id === item.product_id)
    if (p) {
      p.stock = Math.max(0, Number(p.stock) - Number(item.qty || 1))
      p.sales_count = Number(p.sales_count || 0) + Number(item.qty || 1)
    }
  }
  if (orderPayload.coupon_code) {
    const c = db.coupons.find(x => x.code.toUpperCase() === orderPayload.coupon_code.toUpperCase())
    if (c) c.used_count += 1
  }
  pushLocalLog(db, 'Storefront', 'created', 'order', order_number, `${orderPayload.order_type} order by ${orderPayload.customer_name}`)
  saveLocalDB(db)
  return order
}

export async function fetchOrders() {
  const mode = await ensureMode()
  if (mode === 'cloudflare') return (await cfFetch('/orders')).data || []
  return loadLocalDB().orders
}

export async function updateOrder(id, patch) {
  const mode = await ensureMode()
  if (mode === 'cloudflare') return (await cfFetch(`/orders/${id}`, { method: 'PATCH', body: JSON.stringify(patch) })).data
  const db = loadLocalDB()
  const idx = db.orders.findIndex(o => o.id === id)
  if (idx >= 0) {
    db.orders[idx] = { ...db.orders[idx], ...patch, updated_at: new Date().toISOString() }
    pushLocalLog(db, 'Admin', 'updated', 'order', db.orders[idx].order_number, `Updated → ${patch.status || db.orders[idx].status}`)
    saveLocalDB(db)
    return db.orders[idx]
  }
  return null
}

// ── CUSTOMERS ─────────────────────────────────────────────────────────
export async function fetchCustomers() {
  const mode = await ensureMode()
  if (mode === 'cloudflare') return (await cfFetch('/customers')).data || []
  return loadLocalDB().customers
}

export async function updateCustomer(id, patch) {
  const mode = await ensureMode()
  if (mode === 'cloudflare') return cfFetch(`/customers/${id}`, { method: 'PATCH', body: JSON.stringify(patch) })
  const db = loadLocalDB()
  const c = db.customers.find(x => x.id === id)
  if (c) Object.assign(c, patch)
  pushLocalLog(db, 'Admin', 'updated', 'customer', id, `Updated tier → ${patch.tier}`)
  saveLocalDB(db)
  return { ok: true }
}

// ── B2B INQUIRIES ─────────────────────────────────────────────────────
export async function submitInquiry(payload) {
  const mode = await ensureMode()
  if (mode === 'cloudflare') return (await cfFetch('/inquiries', { method: 'POST', body: JSON.stringify(payload) })).data
  const db = loadLocalDB()
  const item = { id: `inq-${Date.now()}`, ...payload, status: 'new', notes: '', created_at: new Date().toISOString() }
  db.inquiries.unshift(item)
  pushLocalLog(db, 'Storefront', 'created', 'inquiry', item.id, `B2B quote from ${item.company_name || item.contact_name}`)
  saveLocalDB(db)
  return item
}

export async function fetchInquiries() {
  const mode = await ensureMode()
  if (mode === 'cloudflare') return (await cfFetch('/inquiries')).data || []
  return loadLocalDB().inquiries
}

export async function updateInquiry(id, patch) {
  const mode = await ensureMode()
  if (mode === 'cloudflare') return cfFetch(`/inquiries/${id}`, { method: 'PATCH', body: JSON.stringify(patch) })
  const db = loadLocalDB()
  const inq = db.inquiries.find(x => x.id === id)
  if (inq) Object.assign(inq, patch)
  pushLocalLog(db, 'Admin', 'updated', 'inquiry', id, `Status → ${patch.status}`)
  saveLocalDB(db)
  return { ok: true }
}

// ── ANALYTICS & ACTIVITY ──────────────────────────────────────────────
export async function fetchAnalytics() {
  const mode = await ensureMode()
  if (mode === 'cloudflare') return cfFetch('/analytics')
  const db = loadLocalDB()
  return {
    orders: db.orders,
    products: db.products,
    customers: db.customers,
    inquiries: db.inquiries,
    logs: db.logs,
  }
}

export async function fetchActivityLogs() {
  const mode = await ensureMode()
  if (mode === 'cloudflare') return (await cfFetch('/activity')).data || []
  return loadLocalDB().logs
}

// Compress image via Canvas so local preview storage holds many banners/products easily
function compressImageToDataUrl(file, maxWidth = 1600, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read image file'))
    reader.onload = () => {
      const img = new window.Image()
      img.onerror = () => resolve(reader.result) // fallback raw if unsupported
      img.onload = () => {
        try {
          const scale = img.width > maxWidth ? maxWidth / img.width : 1
          const w = Math.max(1, Math.round(img.width * scale))
          const h = Math.max(1, Math.round(img.height * scale))
          const canvas = document.createElement('canvas')
          canvas.width = w
          canvas.height = h
          const ctx = canvas.getContext('2d')
          ctx.drawImage(img, 0, 0, w, h)
          const dataUrl = canvas.toDataURL('image/webp', quality)
          resolve(dataUrl.startsWith('data:image/webp') ? dataUrl : canvas.toDataURL('image/jpeg', quality))
        } catch {
          resolve(reader.result)
        }
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

// ── MEDIA UPLOAD (Cloudflare R2 when bound, else free compressed D1-ready DataURL) ──
export async function uploadMedia(file, folder = 'products') {
  const mode = await ensureMode()
  if (mode === 'cloudflare') {
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('folder', folder)
      return await cfFetch('/upload', { method: 'POST', body: fd })
    } catch {
      // R2 not activated (no card needed) — fall back to compressed inline image stored in D1
    }
  }
  if (file.type && file.type.startsWith('image/')) {
    const maxW = folder === 'hero' ? 1440 : 960
    const url = await compressImageToDataUrl(file, maxW, 0.72)
    return { url, key: `inline/${file.name}` }
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve({ url: reader.result, key: `inline/${file.name}` })
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

// ── BACKUP / RESET (Local preview convenience) ────────────────────────
export function exportLocalJSON() {
  const db = loadLocalDB()
  const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `meera-enterprise-backup-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export function resetLocalDemoData() {
  localStorage.removeItem(DB_KEY)
  loadLocalDB()
  window.dispatchEvent(new Event('meera-db-updated'))
}

export function downloadCSV(filename, rows) {
  if (!rows?.length) return
  const headers = Object.keys(rows[0])
  const csv = [
    headers.join(','),
    ...rows.map(r => headers.map(h => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')),
  ].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
