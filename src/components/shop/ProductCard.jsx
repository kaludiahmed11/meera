import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, ShoppingBag, Star, Layers } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import { SpotlightCard } from '../MotionPrimitives'

export default function ProductCard({ product, index = 0, autoSlide = true }) {
  const { formatPrice, buyerMode, getActivePrice, addToCart, wishlist, toggleWishlist } = useStore()
  const allImages = (product.images || []).filter(Boolean)
  // Cap card preview to first 4 designs for fast mobile loading (full gallery stays on ProductPage)
  const slides = allImages.length ? allImages.slice(0, 4) : ['/images/prod-chiffon.jpg']
  const [imgIdx, setImgIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const [visible, setVisible] = useState(false)
  const cardRef = useRef(null)
  const touchStartX = useRef(null)

  const wished = wishlist.includes(product.id)
  const activePrice = getActivePrice(product)
  const outOfStock = Number(product.stock) <= 0
  const lowStock = !outOfStock && Number(product.stock) <= Number(product.low_stock_threshold || 5)
  const discountPct = product.original_price > product.price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0

  // Only auto-slide when the card is actually visible on screen
  useEffect(() => {
    const el = cardRef.current
    if (!el || !autoSlide || slides.length < 2) return
    const io = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.25 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [autoSlide, slides.length])

  // Auto-advance product images only while visible and not paused
  useEffect(() => {
    if (!autoSlide || !visible || paused || slides.length < 2) return
    const timer = setInterval(() => {
      setImgIdx((prev) => (prev + 1) % slides.length)
    }, 4000 + (index % 4) * 650)
    return () => clearInterval(timer)
  }, [autoSlide, visible, paused, slides.length, index])

  // Touch swipe handler for mobile sliding
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX
    setPaused(true)
  }

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return
    const diff = e.changedTouches[0].clientX - touchStartX.current
    if (slides.length > 1 && Math.abs(diff) > 35) {
      e.preventDefault()
      if (diff < 0) setImgIdx((prev) => (prev + 1) % slides.length)
      else setImgIdx((prev) => (prev - 1 + slides.length) % slides.length)
    }
    touchStartX.current = null
    setPaused(false)
  }

  return (
    <div ref={cardRef} className="h-full">
      <SpotlightCard className="group h-full rounded-xl glass-card-hover">
        <div
          className="flex flex-col h-full"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* Auto-Sliding & Swipeable Image Stage (lightweight GPU render) */}
          <div
            className="relative aspect-[3/4] overflow-hidden rounded-t-xl bg-obsidian-900 select-none"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <Link to={`/product/${product.id}`} className="block w-full h-full relative">
              <img
                src={slides[imgIdx]}
                alt={product.name}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent pointer-events-none" />
            </Link>

            {/* Top Badges */}
            <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10 pointer-events-none">
              {product.badge && (
                <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 text-[8px] sm:text-[9px] font-mono font-semibold uppercase tracking-[0.14em] bg-white/95 text-olive-900 border border-[#DFE2D8] rounded-sm shadow-sm w-fit">
                  {product.badge}
                </span>
              )}
              {discountPct > 0 && buyerMode === 'retail' && (
                <span className="px-1.5 py-0.5 text-[8.5px] sm:text-[9px] font-mono font-semibold bg-olive-400 text-white rounded-sm w-fit shadow-sm">
                  -{discountPct}%
                </span>
              )}
              {buyerMode === 'wholesale' && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[8.5px] sm:text-[9px] font-mono font-semibold bg-olive-950 text-white rounded-sm w-fit shadow-sm">
                  <Layers size={9} /> MOQ {product.moq || 4}
                </span>
              )}
            </div>

            {/* Wishlist Button */}
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className={`absolute top-2.5 right-2.5 z-10 h-10 w-10 rounded-full flex items-center justify-center border transition-colors duration-200 shadow-sm ${
                wished
                  ? 'bg-olive-400 border-olive-400 text-white'
                  : 'bg-white/95 border-[#DFE2D8] text-bone-100 hover:border-olive-400 hover:text-olive-400'
              }`}
              aria-label="Toggle wishlist"
            >
              <Heart size={15} fill={wished ? 'currentColor' : 'none'} />
            </button>

            {/* Slider Pagination Dots */}
            {slides.length > 1 && (
              <div className="absolute bottom-2.5 inset-x-0 z-10 flex items-center justify-center gap-1.5">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Show image ${i + 1}`}
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      setImgIdx(i)
                    }}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === imgIdx ? 'w-5 bg-white shadow' : 'w-1.5 bg-white/55 hover:bg-white/85'
                    }`}
                  />
                ))}
              </div>
            )}

            {outOfStock && (
              <div className="absolute inset-0 bg-white/75 backdrop-blur-[2px] flex items-center justify-center z-20">
                <span className="px-3.5 py-1.5 border border-red-300 bg-red-50 text-red-700 font-mono text-[10px] font-semibold uppercase tracking-[0.2em]">
                  Out of Stock
                </span>
              </div>
            )}
          </div>

          {/* Info + Clean Single Add to Bag Action (no View button) */}
          <div className="p-2.5 sm:p-4 flex flex-col flex-1">
            <div className="flex items-center justify-between gap-1.5 mb-1">
              <span className="text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.14em] sm:tracking-[0.2em] text-olive-300 truncate">
                {product.brand || 'Meera Couture'}
              </span>
              <span className="inline-flex items-center gap-0.5 text-[9px] sm:text-[10px] font-mono text-bone-400 shrink-0">
                <Star size={10} className="text-brass fill-brass" /> {product.rating || 4.9}
              </span>
            </div>

            <Link
              to={`/product/${product.id}`}
              className="font-serif text-[15px] sm:text-lg leading-snug text-bone-100 group-hover:text-olive-200 transition line-clamp-2 mb-2 sm:mb-2.5"
            >
              {product.name}
            </Link>

            <div className="mt-auto space-y-2.5">
              <div className="flex items-end justify-between gap-1 pt-2 border-t border-[#ECEEE7]">
                <div className="min-w-0">
                  <div className="font-mono text-xs sm:text-sm font-semibold text-bone-100 flex items-center flex-wrap gap-x-1.5">
                    <span>{Number(activePrice) > 0 ? formatPrice(activePrice) : 'Ask Price'}</span>
                    {buyerMode === 'retail' && Number(activePrice) > 0 && product.original_price > product.price && (
                      <span className="text-[10px] font-normal text-bone-500 line-through">
                        {formatPrice(product.original_price)}
                      </span>
                    )}
                    {buyerMode === 'wholesale' && Number(activePrice) > 0 && (
                      <span className="text-[9px] font-normal text-olive-300">/ pc</span>
                    )}
                  </div>
                  <div className="text-[9px] sm:text-[10px] text-bone-500 mt-0.5 truncate">
                    {product.stitch_type} · {product.fabric}
                  </div>
                </div>
                {outOfStock ? (
                  <span className="inline-flex items-center gap-1 text-[9.5px] sm:text-[10px] font-mono uppercase tracking-wide text-red-700 bg-red-50 border border-red-300 px-2 py-0.5 rounded-full font-bold shrink-0">
                    <span className="h-1.5 w-1.5 rounded-full bg-red-600" /> Out of Stock
                  </span>
                ) : lowStock ? (
                  <span className="inline-flex items-center gap-1 text-[9.5px] sm:text-[10px] font-mono uppercase tracking-wide text-amber-900 bg-amber-50 border border-amber-300 px-2 py-0.5 rounded-full font-bold shrink-0">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> {product.stock} Left
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[9.5px] sm:text-[10px] font-mono uppercase tracking-wide text-[#1D3517] bg-[#EFF5EA] border border-[#B9CFA9] px-2 py-0.5 rounded-full font-bold shrink-0">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" /> {product.stock} In Stock
                  </span>
                )}
              </div>

              {Number(activePrice) > 0 ? (
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => addToCart(product, { size: product.sizes?.[0] || 'Unstitched' })}
                  className="gold-btn-sheen w-full h-9 sm:h-10 rounded-lg bg-olive-400 hover:bg-olive-900 disabled:bg-neutral-300 disabled:text-neutral-600 disabled:cursor-not-allowed text-white text-[10px] sm:text-[10.5px] font-bold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-1.5 active:scale-[0.98] transition shadow-sm"
                >
                  <ShoppingBag size={13} />
                  {outOfStock ? 'Out of Stock' : buyerMode === 'wholesale' ? `Add Set (MOQ ${product.moq || 4})` : 'Add to Bag'}
                </button>
              ) : (
                <a
                  href={`https://wa.me/918141613360?text=${encodeURIComponent(product.whatsapp_msg || `Hi Meera Export! Please share price & booking details for *${product.name}*.`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full h-9 sm:h-10 rounded-lg bg-wa hover:brightness-95 text-white text-[10px] sm:text-[10.5px] font-bold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-1.5 active:scale-[0.98] transition shadow-sm"
                >
                  Book on WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      </SpotlightCard>
    </div>
  )
}
