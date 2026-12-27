import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Eye, ShoppingBag, Star, Layers } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import { SpotlightCard } from '../MotionPrimitives'

export default function ProductCard({ product, index = 0 }) {
  const { formatPrice, buyerMode, getActivePrice, addToCart, wishlist, toggleWishlist, setQuickViewProduct } = useStore()
  const [hovered, setHovered] = useState(false)
  const wished = wishlist.includes(product.id)
  const activePrice = getActivePrice(product)
  const outOfStock = Number(product.stock) <= 0
  const lowStock = !outOfStock && Number(product.stock) <= Number(product.low_stock_threshold || 5)
  const discountPct = product.original_price > product.price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.6, delay: Math.min(index * 0.06, 0.36), ease: [0.22, 1, 0.36, 1] }}
    >
      <SpotlightCard className="group h-full rounded-xl glass-card-hover">
        <div
          className="flex flex-col h-full"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          {/* Image Stage */}
          <div className="relative aspect-[3/4] overflow-hidden rounded-t-xl bg-obsidian-900">
            <Link to={`/product/${product.id}`} className="block w-full h-full">
              <img
                src={product.images?.[0] || '/images/prod-chiffon.jpg'}
                alt={product.name}
                loading="lazy"
                className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
                  hovered && product.images?.[1] ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
                } ${hovered ? 'scale-105' : ''}`}
              />
              {product.images?.[1] && (
                <img
                  src={product.images[1]}
                  alt={`${product.name} alternate view`}
                  loading="lazy"
                  className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
                    hovered ? 'opacity-100 scale-100' : 'opacity-0 scale-110'
                  }`}
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent pointer-events-none" />
            </Link>

            {/* Top Badges */}
            <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
              {product.badge && (
                <span className="px-2.5 py-1 text-[9px] font-mono font-semibold uppercase tracking-[0.16em] bg-white/95 backdrop-blur-md text-olive-900 border border-[#DFE2D8] rounded-sm shadow-sm">
                  {product.badge}
                </span>
              )}
              {discountPct > 0 && buyerMode === 'retail' && (
                <span className="px-2 py-0.5 text-[9px] font-mono font-semibold bg-olive-400 text-white rounded-sm w-fit shadow-sm">
                  -{discountPct}%
                </span>
              )}
              {buyerMode === 'wholesale' && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[9px] font-mono font-semibold bg-olive-950 text-white rounded-sm w-fit shadow-sm">
                  <Layers size={10} /> MOQ {product.moq || 4}
                </span>
              )}
            </div>

            {/* Wishlist Button */}
            <button
              onClick={() => toggleWishlist(product.id)}
              className={`absolute top-3 right-3 z-10 h-9 w-9 rounded-full backdrop-blur-md flex items-center justify-center border transition-all duration-300 shadow-sm ${
                wished
                  ? 'bg-olive-400 border-olive-400 text-white'
                  : 'bg-white/90 border-[#DFE2D8] text-bone-100 hover:border-olive-400 hover:text-olive-400'
              }`}
              aria-label="Toggle wishlist"
            >
              <Heart size={15} fill={wished ? 'currentColor' : 'none'} />
            </button>

            {outOfStock && (
              <div className="absolute inset-0 bg-white/75 backdrop-blur-[2px] flex items-center justify-center z-10">
                <span className="px-4 py-2 border border-red-300 bg-red-50 text-red-700 font-mono text-[10px] font-semibold uppercase tracking-[0.22em]">
                  Sold Out
                </span>
              </div>
            )}

            {/* Desktop Hover Action Bar */}
            <div
              className={`hidden sm:flex absolute inset-x-3 bottom-3 z-20 gap-2 transition-all duration-300 ${
                hovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none'
              }`}
            >
              <button
                onClick={() => setQuickViewProduct(product)}
                className="flex-1 h-10 bg-white/95 hover:bg-white border border-[#D4D6CC] text-bone-100 text-[10px] font-semibold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-1.5 backdrop-blur-md transition shadow-sm"
              >
                <Eye size={13} /> Quick View
              </button>
              <button
                disabled={outOfStock}
                onClick={() => addToCart(product, { size: product.sizes?.[0] || 'Unstitched' })}
                className="flex-1 h-10 bg-olive-400 hover:bg-olive-900 disabled:opacity-50 text-white text-[10px] font-bold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-1.5 transition shadow-sm"
              >
                <ShoppingBag size={13} /> {buyerMode === 'wholesale' ? 'Add Set' : 'Add'}
              </button>
            </div>
          </div>

          {/* Info */}
          <div className="p-3 sm:p-4 flex flex-col flex-1">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.16em] sm:tracking-[0.2em] text-olive-300 truncate">
                {product.brand || 'Meera Couture'}
              </span>
              <span className="inline-flex items-center gap-0.5 text-[9px] sm:text-[10px] font-mono text-bone-400 shrink-0">
                <Star size={10} className="text-brass fill-brass" /> {product.rating || 4.9}
              </span>
            </div>

            <Link
              to={`/product/${product.id}`}
              className="font-serif text-base sm:text-lg leading-snug text-bone-100 group-hover:text-olive-200 transition line-clamp-2 mb-2.5 sm:mb-3"
            >
              {product.name}
            </Link>

            <div className="mt-auto flex items-end justify-between gap-1.5 pt-2 border-t border-olive-500/10">
              <div className="min-w-0">
                <div className="font-mono text-xs sm:text-sm font-semibold text-bone-100 flex items-center flex-wrap gap-x-1.5">
                  <span>{formatPrice(activePrice)}</span>
                  {buyerMode === 'retail' && product.original_price > product.price && (
                    <span className="text-[10px] sm:text-[11px] font-normal text-bone-500 line-through">
                      {formatPrice(product.original_price)}
                    </span>
                  )}
                  {buyerMode === 'wholesale' && (
                    <span className="text-[9px] font-normal text-olive-300">/ pc</span>
                  )}
                </div>
                <div className="text-[9px] sm:text-[10px] text-bone-500 mt-0.5 truncate">
                  {product.stitch_type} · {product.fabric}
                </div>
              </div>
              {lowStock && (
                <span className="text-[8px] sm:text-[9px] font-mono uppercase tracking-wider text-amber-700 font-semibold shrink-0">
                  {product.stock} left
                </span>
              )}
            </div>

            {/* Mobile Touch Actions */}
            <div className="flex sm:hidden gap-1.5 mt-2.5">
              <button
                onClick={() => setQuickViewProduct(product)}
                className="flex-1 h-8 rounded bg-obsidian-900 border border-olive-500/30 text-bone-200 text-[9px] font-semibold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-1 active:scale-95 transition"
              >
                <Eye size={11} /> View
              </button>
              <button
                disabled={outOfStock}
                onClick={() => addToCart(product, { size: product.sizes?.[0] || 'Unstitched' })}
                className="flex-1 h-8 rounded bg-olive-400 disabled:opacity-50 text-white text-[9px] font-bold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-1 active:scale-95 transition"
              >
                <ShoppingBag size={11} /> {buyerMode === 'wholesale' ? 'Set' : 'Add'}
              </button>
            </div>
          </div>
        </div>
      </SpotlightCard>
    </motion.div>
  )
}
