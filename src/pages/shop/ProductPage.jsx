import { useEffect, useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, ShoppingBag, Heart, Layers, ShieldCheck, Truck, MessageCircle, Star, Check, Plus, Minus, ChevronLeft, ChevronRight } from 'lucide-react'
import { fetchProductById, fetchProducts } from '../../lib/api'
import { useStore } from '../../context/StoreContext'
import Navbar from '../../components/shop/Navbar'
import Footer from '../../components/shop/Footer'
import ProductCard from '../../components/shop/ProductCard'

export default function ProductPage() {
  const { id } = useParams()
  const { formatPrice, buyerMode, setBuyerMode, getActivePrice, addToCart, wishlist, toggleWishlist, openInquiry, waLink } = useStore()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [related, setRelated] = useState([])
  const [imgIdx, setImgIdx] = useState(0)
  const [size, setSize] = useState('Unstitched')
  const [color, setColor] = useState('')
  const [qty, setQty] = useState(1)

  // Fetch product only when route :id changes (keeps user size/color/image selections on mode toggle)
  useEffect(() => {
    let active = true
    setLoading(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    fetchProductById(id)
      .then((p) => {
        if (!active) return
        setProduct(p)
        setImgIdx(0)
        if (p) {
          setSize(p.sizes?.[0] || 'Unstitched')
          setColor(p.colors?.[0] || '')
          const maxStock = Number(p.stock || 0)
          const minQty = buyerMode === 'wholesale' ? Math.min(Number(p.moq || 1), maxStock || 1) : 1
          setQty(Math.max(1, minQty))
          fetchProducts({ category: p.category }).then((list) => {
            if (active) setRelated(list.filter((x) => x.id !== p.id).slice(0, 4))
          })
        }
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id])

  // Adjust quantity cleanly when Retail <-> Wholesale mode changes without resetting size/color
  useEffect(() => {
    if (!product) return
    const maxStock = Number(product.stock || 0)
    const minQty = buyerMode === 'wholesale' ? Math.min(Number(product.moq || 1), maxStock || 1) : 1
    setQty((prev) => Math.max(minQty, Math.min(maxStock || 1, prev)))
  }, [buyerMode, product])

  if (loading) {
    return (
      <div className="min-h-screen bg-obsidian-950 text-bone-100 overflow-x-clip">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-32 text-center font-serif text-3xl text-olive-300 animate-pulse">
          Loading couture piece…
        </div>
        <Footer />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-obsidian-950 text-bone-100 overflow-x-clip">
        <Navbar />
        <div className="max-w-xl mx-auto px-4 py-28 text-center space-y-5">
          <h1 className="font-serif text-4xl font-light">Piece not found</h1>
          <p className="text-sm text-bone-400">This design may have sold out or moved. Browse our latest catalogue below.</p>
          <Link to="/shop" className="btn-olive rounded-lg">Browse Catalogue</Link>
        </div>
        <Footer />
      </div>
    )
  }

  const wished = wishlist.includes(product.id)
  const unitPrice = getActivePrice(product)
  const gallery = (product.images || []).filter(Boolean)
  const totalImgs = gallery.length
  const goToImg = (idx) => {
    if (!totalImgs) return
    const next = (idx + totalImgs) % totalImgs
    setImgIdx(next)
    if (product.colors?.[next]) setColor(product.colors[next])
  }
  let touchStartX = null

  return (
    <div className="min-h-screen bg-obsidian-950 text-bone-100 overflow-x-clip">
      <Navbar />
      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10">
        <Link to="/shop" className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-bone-400 hover:text-olive-300 mb-8 transition">
          <ArrowLeft size={14} /> Back to Catalogue
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Swipeable Gallery */}
          <div className="lg:col-span-6 space-y-3">
            <div
              className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-olive-500/20 bg-obsidian-900 select-none touch-pan-y"
              onTouchStart={(e) => { touchStartX = e.touches[0].clientX }}
              onTouchEnd={(e) => {
                if (touchStartX === null || totalImgs < 2) return
                const dx = e.changedTouches[0].clientX - touchStartX
                if (Math.abs(dx) > 35) goToImg(dx < 0 ? imgIdx + 1 : imgIdx - 1)
                touchStartX = null
              }}
            >
              <img
                src={gallery[imgIdx] || '/images/prod-chiffon.jpg'}
                alt={product.name}
                className="w-full h-full object-cover object-top transition-opacity duration-200"
              />
              {totalImgs > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => goToImg(imgIdx - 1)}
                    aria-label="Previous design"
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/90 text-bone-100 shadow-md border border-[#E3E5DC] flex items-center justify-center hover:bg-white active:scale-95 transition"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => goToImg(imgIdx + 1)}
                    aria-label="Next design"
                    className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/90 text-bone-100 shadow-md border border-[#E3E5DC] flex items-center justify-center hover:bg-white active:scale-95 transition"
                  >
                    <ChevronRight size={18} />
                  </button>
                  <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/65 text-white font-mono text-[10px] font-semibold backdrop-blur-sm">
                    {imgIdx + 1} / {totalImgs}
                  </span>
                </>
              )}
            </div>
            {totalImgs > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                {gallery.map((src, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => goToImg(i)}
                    className={`shrink-0 w-16 sm:w-20 aspect-[3/4] rounded-xl overflow-hidden border-2 transition ${imgIdx === i ? 'border-olive-400 scale-[1.03]' : 'border-transparent opacity-60 hover:opacity-100'}`}
                  >
                    <img src={src} alt={`Design ${i + 1}`} loading="lazy" className="w-full h-full object-cover object-top" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info Panel */}
          <div className="lg:col-span-6 flex flex-col">
            <div className="flex items-center justify-between">
              <span className="eyebrow">{product.brand} · {product.sku}</span>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono text-bone-300">
                <Star size={13} className="text-brass fill-brass" /> {product.rating} ({product.reviews_count})
              </span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl font-light leading-tight mt-3 text-bone-100">
              {product.name}
            </h1>

            <p className="text-bone-300/85 text-sm sm:text-base leading-relaxed mt-4">{product.description}</p>

            {/* Pricing & Availability Card */}
            <div className="glass-card rounded-2xl p-5 mt-6 space-y-4">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="font-mono text-3xl font-semibold text-olive-900">{formatPrice(unitPrice)}</span>
                {product.original_price > product.price && (
                  <span className="font-mono text-sm text-bone-500 line-through">{formatPrice(product.original_price)}</span>
                )}
              </div>

              {/* High-visibility Live Inventory Status Card */}
              {(() => {
                const stockNum = Number(product.stock || 0)
                const lowThr = Number(product.low_stock_threshold || 5)
                const isOut = stockNum <= 0
                const isLow = !isOut && stockNum <= lowThr
                const barPct = isOut ? 0 : isLow ? Math.max(12, Math.min(35, (stockNum / Math.max(lowThr * 2, 10)) * 100)) : Math.min(100, Math.max(45, stockNum * 5))
                return (
                  <div
                    className={`mt-4 rounded-xl border px-3.5 py-3 space-y-2 ${
                      isOut
                        ? 'bg-red-50 border-red-300 text-red-800'
                        : isLow
                          ? 'bg-amber-50 border-amber-300 text-amber-900'
                          : 'bg-[#EFF5EA] border-[#B9CFA9] text-[#1D3517]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-2 text-xs sm:text-[13px] font-semibold">
                        <span className="relative flex h-2.5 w-2.5 shrink-0">
                          {!isOut && (
                            <span
                              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-60 ${
                                isLow ? 'bg-amber-500' : 'bg-emerald-500'
                              }`}
                            />
                          )}
                          <span
                            className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                              isOut ? 'bg-red-600' : isLow ? 'bg-amber-500' : 'bg-emerald-600'
                            }`}
                          />
                        </span>
                        {isOut
                          ? 'Out of Stock — Currently Unavailable'
                          : isLow
                            ? `Hurry! Only ${stockNum} ${stockNum === 1 ? 'piece' : 'pieces'} left`
                            : `${stockNum} ${stockNum === 1 ? 'piece' : 'pieces'} in stock · Ready to ship`}
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider shrink-0 ${
                          isOut
                            ? 'bg-red-600 text-white'
                            : isLow
                              ? 'bg-amber-500 text-white'
                              : 'bg-[#26421F] text-white'
                        }`}
                      >
                        {isOut ? 'Sold Out' : isLow ? 'Low Stock' : 'Available'}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-black/10 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isOut ? 'bg-red-500' : isLow ? 'bg-amber-500' : 'bg-emerald-600'
                        }`}
                        style={{ width: `${barPct}%` }}
                      />
                    </div>
                    {isOut && (
                      <p className="text-[11px] text-red-700/90">
                        This design is temporarily sold out. Tap <strong>Order on WhatsApp</strong> below to ask about restock.
                      </p>
                    )}
                  </div>
                )
              })()}
            </div>

            {/* Sizes */}
            <div className="mt-6">
              <div className="label-dark">Size / Tailoring</div>
              <div className="flex flex-wrap gap-2">
                {(product.sizes || ['Unstitched']).map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`px-4 py-2 rounded-lg text-xs font-mono border transition ${
                      size === s ? 'bg-olive-400 text-white border-olive-300 font-semibold' : 'border-olive-500/25 text-bone-300 hover:border-olive-400'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Colors */}
            {product.colors?.length > 0 && (
              <div className="mt-5">
                <div className="label-dark">Shade</div>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((c, ci) => (
                    <button
                      key={c}
                      onClick={() => { setColor(c); if (ci < totalImgs) setImgIdx(ci) }}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs border transition ${
                        color === c ? 'border-olive-300 bg-olive-400/15 text-olive-200' : 'border-olive-500/20 text-bone-400'
                      }`}
                    >
                      {color === c && <Check size={12} />} {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Qty + Actions */}
            <div className="mt-7 flex flex-wrap gap-3">
              <div className="inline-flex items-center border border-[#D4D6CC] rounded-lg bg-white">
                <button
                  type="button"
                  onClick={() => {
                    const maxStock = Number(product.stock || 0)
                    const minQty = buyerMode === 'wholesale' ? Math.min(Number(product.moq || 1), maxStock || 1) : 1
                    setQty(Math.max(minQty, qty - 1))
                  }}
                  className="px-3.5 py-3 text-bone-200 hover:text-olive-400"
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span className="px-4 font-mono text-sm font-semibold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty(Math.min(Math.max(1, Number(product.stock || 1)), qty + 1))}
                  className="px-3.5 py-3 text-bone-200 hover:text-olive-400"
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>
              <button
                disabled={Number(product.stock) <= 0}
                onClick={() => addToCart(product, { qty, size, color })}
                className="btn-olive flex-1 rounded-lg disabled:bg-neutral-300 disabled:text-neutral-600 disabled:cursor-not-allowed"
              >
                <ShoppingBag size={15} />{' '}
                {Number(product.stock) <= 0
                  ? 'Out of Stock'
                  : `Add ${qty} to Bag · ${formatPrice(unitPrice * qty)}`}
              </button>
              <button
                onClick={() => toggleWishlist(product.id)}
                className={`px-4 rounded-lg border transition ${wished ? 'bg-olive-400 border-olive-300 text-white' : 'border-olive-500/30 text-bone-200 hover:border-olive-300'}`}
                aria-label="Save to wishlist"
              >
                <Heart size={18} fill={wished ? 'currentColor' : 'none'} />
              </button>
            </div>

            <div className="mt-3">
              <a
                href={waLink(`Hi Meera Enterprise! I'm interested in *${product.name}* (SKU: ${product.sku}, Qty: ${qty}).`)}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-wa text-white font-semibold uppercase tracking-[0.16em] text-[10.5px]"
              >
                <MessageCircle size={15} /> Order on WhatsApp
              </a>
            </div>

            {/* Technical Specs */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-8">
              {[
                ['Fabric', product.fabric],
                ['Embroidery / Work', product.work_type],
                ['Stitch Format', product.stitch_type],
                ['Set Contents', `${product.pieces || 3} Pieces`],
                ['Garment Care', product.care],
                ['Parcel Weight', `${product.weight_grams || 650}g`],
              ].map(([k, v]) => (
                <div key={k} className="bg-obsidian-900/70 border border-olive-500/15 rounded-xl p-3">
                  <div className="text-[9px] font-mono uppercase tracking-wider text-bone-500">{k}</div>
                  <div className="text-xs text-bone-100 mt-1">{v || '—'}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-6 mt-6 pt-6 border-t border-olive-500/15 text-xs text-bone-400">
              <span className="inline-flex items-center gap-2"><ShieldCheck size={15} className="text-olive-300" /> 100% Authentic Designer Set</span>
              <span className="inline-flex items-center gap-2"><Truck size={15} className="text-olive-300" /> DHL / FedEx Global Dispatch</span>
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-24 pt-16 border-t border-olive-500/15">
            <h2 className="font-serif text-3xl sm:text-4xl font-light mb-8">Complementary <em className="italic text-olive-300">Pieces</em></h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  )
}
