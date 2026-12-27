import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { fetchProducts, fetchCategories, fetchBrands } from '../../lib/api'
import { useStore } from '../../context/StoreContext'
import Navbar from '../../components/shop/Navbar'
import Footer from '../../components/shop/Footer'
import ProductCard from '../../components/shop/ProductCard'

export default function ShopPage() {
  const { wishlist, buyerMode, setBuyerMode } = useStore()
  const [params, setParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [loading, setLoading] = useState(true)

  const category = params.get('category') || 'all'
  const brand = params.get('brand') || 'all'
  const search = params.get('search') || ''
  const onlyWish = params.get('wishlist') === '1'
  const [sort, setSort] = useState('featured')
  const [stitch, setStitch] = useState('all')

  useEffect(() => {
    Promise.all([fetchProducts(), fetchCategories(), fetchBrands()]).then(([p, c, b]) => {
      setProducts(p)
      setCategories(c)
      setBrands(b)
      setLoading(false)
    })
  }, [])

  const updateParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (!value || value === 'all') next.delete(key)
    else next.set(key, value)
    setParams(next)
  }

  const filtered = useMemo(() => {
    let list = [...products]
    if (onlyWish) list = list.filter((p) => wishlist.includes(p.id))
    if (category !== 'all') list = list.filter((p) => p.category === category)
    if (brand !== 'all') list = list.filter((p) => (p.brand || '').toLowerCase() === brand.toLowerCase())
    if (stitch !== 'all') list = list.filter((p) => p.stitch_type === stitch)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter((p) =>
        p.name.toLowerCase().includes(q) ||
        (p.brand || '').toLowerCase().includes(q) ||
        (p.fabric || '').toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q)
      )
    }
    if (sort === 'price_asc') list.sort((a, b) => a.price - b.price)
    else if (sort === 'price_desc') list.sort((a, b) => b.price - a.price)
    else if (sort === 'popular') list.sort((a, b) => (b.sales_count || 0) - (a.sales_count || 0))
    else list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0))
    return list
  }, [products, category, brand, search, sort, stitch, onlyWish, wishlist])

  const brandStats = useMemo(() => {
    const counts = new Map()
    for (const p of products) {
      if (!p.brand) continue
      const k = p.brand.toLowerCase()
      counts.set(k, { name: p.brand, count: (counts.get(k)?.count || 0) + 1 })
    }
    for (const b of brands) {
      const k = b.name.toLowerCase()
      if (!counts.has(k)) counts.set(k, { name: b.name, count: 0 })
    }
    return [...counts.values()].filter((b) => b.count > 0).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
  }, [products, brands])

  return (
    <div className="min-h-screen bg-obsidian-950 text-bone-100 overflow-x-clip">
      <Navbar />
      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-olive-500/20">
          <div>
            <div className="eyebrow mb-2">{onlyWish ? 'Saved Pieces' : 'Complete Archive'}</div>
            <h1 className="font-serif text-4xl sm:text-6xl font-light">
              {onlyWish
                ? 'Your Wishlist'
                : brand !== 'all'
                  ? brand
                  : category === 'all'
                    ? 'Couture Catalogue'
                    : categories.find(c => c.slug === category)?.name || category}
            </h1>
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-bone-400 mt-3">
              {filtered.length} designs · Showing {buyerMode === 'wholesale' ? 'wholesale export pricing' : 'retail pricing'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            <div className="relative flex-1 sm:flex-initial">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-olive-400" />
              <input
                value={search}
                onChange={(e) => updateParam('search', e.target.value)}
                placeholder="Search brand, SKU, fabric…"
                className="input-dark pl-10 w-full sm:w-64 text-xs"
              />
            </div>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="input-dark w-auto text-xs font-mono">
              <option value="featured">Sort: Featured</option>
              <option value="popular">Sort: Bestselling</option>
              <option value="price_asc">Price: Low → High</option>
              <option value="price_desc">Price: High → Low</option>
            </select>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex items-center gap-2 py-5 overflow-x-auto no-scrollbar sm:flex-wrap">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-olive-300 mr-2">
            <SlidersHorizontal size={13} /> Filters
          </span>
          <select value={category} onChange={(e) => updateParam('category', e.target.value)} className="input-dark w-auto py-1.5 text-xs">
            <option value="all">All Categories</option>
            {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
          <select value={brand} onChange={(e) => updateParam('brand', e.target.value)} className="input-dark w-auto py-1.5 text-xs">
            <option value="all">All Designer Houses</option>
            {brands.map((b) => <option key={b.id} value={b.name}>{b.name}</option>)}
          </select>
          <select value={stitch} onChange={(e) => setStitch(e.target.value)} className="input-dark w-auto py-1.5 text-xs">
            <option value="all">All Stitch Types</option>
            <option value="Unstitched">Unstitched</option>
            <option value="Semi-Stitched">Semi-Stitched</option>
            <option value="Stitched">Stitched</option>
          </select>
          <button
            onClick={() => setBuyerMode(buyerMode === 'retail' ? 'wholesale' : 'retail')}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-mono uppercase border transition ${
              buyerMode === 'wholesale' ? 'bg-olive-400 text-white border-olive-300 font-semibold' : 'border-olive-500/25 text-olive-200'
            }`}
          >
            {buyerMode === 'wholesale' ? 'B2B Mode: ON' : 'Switch to B2B Rates'}
          </button>
          {(category !== 'all' || brand !== 'all' || search || stitch !== 'all' || onlyWish) && (
            <button
              onClick={() => { setParams({}); setStitch('all') }}
              className="inline-flex items-center gap-1 text-xs text-bone-400 hover:text-olive-300 ml-auto"
            >
              <X size={13} /> Clear filters
            </button>
          )}
        </div>

        {/* Quick Brand-Wise Pill Strip */}
        {brandStats.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-5 no-scrollbar">
            <button
              type="button"
              onClick={() => updateParam('brand', 'all')}
              className={`px-3.5 py-1.5 rounded-full text-[10.5px] font-mono uppercase tracking-[0.14em] whitespace-nowrap border transition ${
                brand === 'all'
                  ? 'bg-olive-400 text-white border-olive-400'
                  : 'bg-white border-[#DFE2D8] text-bone-300 hover:border-olive-400 hover:text-olive-400'
              }`}
            >
              All Brands ({products.length})
            </button>
            {brandStats.map((b) => (
              <button
                key={b.name}
                type="button"
                onClick={() => updateParam('brand', b.name)}
                className={`px-3.5 py-1.5 rounded-full text-[10.5px] font-mono uppercase tracking-[0.14em] whitespace-nowrap border transition ${
                  brand.toLowerCase() === b.name.toLowerCase()
                    ? 'bg-olive-400 text-white border-olive-400'
                    : 'bg-white border-[#DFE2D8] text-bone-300 hover:border-olive-400 hover:text-olive-400'
                }`}
              >
                {b.name} ({b.count})
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="aspect-[3/4] rounded-xl bg-obsidian-900 animate-pulse border border-olive-500/10" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass-card rounded-2xl py-20 text-center">
            <p className="font-serif text-3xl text-bone-200">No pieces found</p>
            <p className="text-sm text-bone-400 mt-2">Try clearing filters or search another designer house.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {filtered.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
