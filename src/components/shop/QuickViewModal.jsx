import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X, ShoppingBag, Layers, Check, ArrowUpRight, Star } from 'lucide-react'
import { useStore } from '../../context/StoreContext'

export default function QuickViewModal() {
  const { quickViewProduct: p, setQuickViewProduct, formatPrice, buyerMode, getActivePrice, addToCart, openInquiry } = useStore()
  const [size, setSize] = useState('Unstitched')
  const [color, setColor] = useState('')
  const [imgIdx, setImgIdx] = useState(0)

  useEffect(() => {
    if (p) {
      setSize(p.sizes?.[0] || 'Unstitched')
      setColor(p.colors?.[0] || '')
      setImgIdx(0)
    }
  }, [p])

  return (
    <AnimatePresence>
      {p && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setQuickViewProduct(null)}
          className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl glass-dark rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2 relative shadow-2xl max-h-[92vh]"
          >
            <button
              onClick={() => setQuickViewProduct(null)}
              className="absolute top-4 right-4 z-20 h-9 w-9 rounded-full bg-obsidian-950/80 border border-olive-500/30 flex items-center justify-center text-bone-200 hover:text-olive-300"
            >
              <X size={18} />
            </button>

            {/* Images */}
            <div className="relative bg-obsidian-900 flex flex-col">
              <div className="aspect-[3/4] md:aspect-auto md:flex-1 relative overflow-hidden">
                <img src={p.images?.[imgIdx] || '/images/prod-chiffon.jpg'} alt={p.name} className="w-full h-full object-cover" />
              </div>
              {p.images?.length > 1 && (
                <div className="flex gap-2 p-3 bg-obsidian-950/80 border-t border-olive-500/15">
                  {p.images.map((im, i) => (
                    <button
                      key={i}
                      onClick={() => setImgIdx(i)}
                      className={`h-14 w-12 rounded overflow-hidden border transition ${
                        imgIdx === i ? 'border-olive-300' : 'border-transparent opacity-60'
                      }`}
                    >
                      <img src={im} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details */}
            <div className="p-6 sm:p-8 flex flex-col overflow-y-auto">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.22em] text-olive-300">
                <span>{p.brand} · {p.sku}</span>
                <span className="inline-flex items-center gap-1 text-bone-300"><Star size={12} className="text-brass fill-brass" /> {p.rating}</span>
              </div>
              <h2 className="font-serif text-3xl text-bone-100 leading-tight mt-2">{p.name}</h2>
              <p className="text-sm text-bone-400 leading-relaxed mt-3">{p.description}</p>

              <div className="mt-5 flex items-baseline gap-3">
                <span className="font-mono text-2xl font-semibold text-olive-200">{formatPrice(getActivePrice(p))}</span>
                {p.original_price > p.price && buyerMode === 'retail' && (
                  <span className="font-mono text-sm text-bone-500 line-through">{formatPrice(p.original_price)}</span>
                )}
                <span className="text-[10px] font-mono uppercase tracking-wider text-olive-400 border border-olive-500/30 px-2 py-0.5 rounded">
                  {buyerMode === 'wholesale' ? `MOQ ${p.moq} pcs` : `${p.stock} in stock`}
                </span>
              </div>

              {/* Specs */}
              <div className="grid grid-cols-2 gap-2.5 mt-5 text-xs">
                {[['Fabric', p.fabric], ['Work', p.work_type], ['Type', p.stitch_type], ['Pieces', `${p.pieces || 3} Pc Set`]].map(([k, v]) => (
                  <div key={k} className="bg-obsidian-900/70 border border-olive-500/15 rounded-lg p-2.5">
                    <div className="text-[9px] font-mono uppercase tracking-wider text-bone-500">{k}</div>
                    <div className="text-bone-200 mt-0.5 truncate">{v || '—'}</div>
                  </div>
                ))}
              </div>

              {/* Sizes */}
              <div className="mt-5">
                <div className="label-dark">Select Size / Format</div>
                <div className="flex flex-wrap gap-2">
                  {(p.sizes || ['Unstitched']).map((s) => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      className={`px-3 py-1.5 rounded-md text-xs font-mono border transition ${
                        size === s ? 'bg-olive-400 text-white border-olive-300 font-semibold' : 'border-olive-500/25 text-bone-300 hover:border-olive-400'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Colors */}
              {p.colors?.length > 0 && (
                <div className="mt-4">
                  <div className="label-dark">Shade</div>
                  <div className="flex flex-wrap gap-2">
                    {p.colors.map((c) => (
                      <button
                        key={c}
                        onClick={() => setColor(c)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs border transition ${
                          color === c ? 'border-olive-300 bg-olive-400/15 text-olive-200' : 'border-olive-500/20 text-bone-400'
                        }`}
                      >
                        {color === c && <Check size={12} />} {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-auto pt-6 space-y-2.5">
                <button
                  disabled={p.stock <= 0}
                  onClick={() => {
                    addToCart(p, { size, color })
                    setQuickViewProduct(null)
                  }}
                  className="btn-olive w-full rounded-lg disabled:opacity-50"
                >
                  <ShoppingBag size={15} /> {buyerMode === 'wholesale' ? `Add Wholesale Set (${p.moq} pcs)` : 'Add To Bag'}
                </button>
                <div className="flex gap-2">
                  <button
                    onClick={() => { setQuickViewProduct(null); openInquiry(p.name) }}
                    className="btn-olive-outline flex-1 rounded-lg py-2.5"
                  >
                    <Layers size={14} /> Bulk Quote
                  </button>
                  <Link
                    to={`/product/${p.id}`}
                    onClick={() => setQuickViewProduct(null)}
                    className="btn-ghost-dark flex-1 rounded-lg py-2.5"
                  >
                    Full Specs <ArrowUpRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
