import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Play, Pause, ChevronLeft, ChevronRight, X, ShoppingBag,
  Volume2, VolumeX, Eye,
} from 'lucide-react'
import { fetchReels, fetchProducts } from '../../lib/api'
import { useStore } from '../../context/StoreContext'
import { Reveal } from '../MotionPrimitives'

function getInstagramEmbedUrl(url) {
  if (!url) return ''
  const match = String(url).match(/instagram\.com\/(?:reel|reels|p)\/([A-Za-z0-9_-]+)/i)
  if (!match) return ''
  return `https://www.instagram.com/reel/${match[1]}/embed/`
}

/**
 * Individual inline-running Shoppable Reel Card
 * Shows the continuously running video (or animated lookbook frames) on top
 * paired directly with the linked product thumbnail, price & Add-to-Bag bar.
 */
function ShoppableReelCard({ reel, product, index, onOpen }) {
  const { addToCart, formatPrice, getActivePrice, buyerMode } = useStore()
  const frames = [reel.poster_url, ...(product?.images || [])]
    .filter(Boolean)
    .filter((v, i, a) => a.indexOf(v) === i)
  const [frameIdx, setFrameIdx] = useState(0)

  // Continuously cycle showcase images smoothly when no MP4 is uploaded yet
  useEffect(() => {
    if (reel.video_url || frames.length < 2) return
    const t = setInterval(() => {
      setFrameIdx((i) => (i + 1) % frames.length)
    }, 3200 + (index % 3) * 450)
    return () => clearInterval(t)
  }, [reel.video_url, frames.length, index])

  const price = product ? getActivePrice(product) : 0
  const discountPct = product && buyerMode === 'retail' && product.original_price > product.price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.05, 0.25) }}
      className="group shrink-0 w-[72vw] sm:w-[270px] lg:w-[285px] snap-start rounded-2xl overflow-hidden bg-white border border-[#E4E6DE] shadow-[0_10px_32px_-18px_rgba(20,23,20,0.22)] hover:shadow-[0_20px_48px_-18px_rgba(24,36,20,0.3)] transition-all duration-300 flex flex-col"
    >
      {/* Inline Running 9:16 Video Area */}
      <button
        type="button"
        onClick={() => onOpen(reel)}
        className="relative aspect-[9/14] w-full overflow-hidden bg-[#141714] text-left block"
      >
        {reel.video_url ? (
          <video
            src={reel.video_url}
            poster={reel.poster_url}
            autoPlay
            loop
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <AnimatePresence mode="wait">
            <motion.img
              key={frames[frameIdx] || reel.poster_url}
              src={frames[frameIdx] || reel.poster_url || '/images/prod-chiffon.jpg'}
              alt={reel.title}
              initial={{ opacity: 0.55, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1.1 }}
              exit={{ opacity: 0.35 }}
              transition={{ opacity: { duration: 0.45 }, scale: { duration: 3.6, ease: 'linear' } }}
              className="absolute inset-0 w-full h-full object-cover"
            />
          </AnimatePresence>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25 pointer-events-none" />

        {/* Top Live Badge + Views */}
        <div className="absolute top-3 inset-x-3 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md text-white text-[9px] font-mono uppercase tracking-[0.14em]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#6EF094] animate-pulse" />
            {reel.views || '18K'}
          </span>
          <span className="h-8 w-8 rounded-full bg-white/90 text-[#182414] flex items-center justify-center shadow group-hover:scale-110 transition">
            <Play size={13} className="ml-0.5 fill-current" />
          </span>
        </div>

        {/* Bottom Caption inside Video */}
        <div className="absolute bottom-3 inset-x-3.5 text-white">
          <span className="inline-block px-2 py-0.5 rounded bg-olive-400/90 text-[8.5px] font-mono font-semibold uppercase tracking-[0.16em] mb-1.5">
            {reel.tag || 'Shop Look'}
          </span>
          <div className="font-serif text-lg leading-snug line-clamp-1">{reel.title}</div>
        </div>
      </button>

      {/* Docked Product Card attached directly underneath the Reel */}
      {product ? (
        <div className="p-3 bg-white flex flex-col gap-2.5 flex-1">
          <Link to={`/product/${product.id}`} className="flex items-center gap-2.5 min-w-0 group/prod">
            <img
              src={product.images?.[0] || reel.poster_url}
              alt={product.name}
              className="h-12 w-10 rounded-lg object-cover border border-[#E6E8E0] shrink-0"
            />
            <div className="flex-1 min-w-0">
              <div className="text-[11.5px] font-medium text-bone-100 leading-tight line-clamp-1 group-hover/prod:text-olive-400 transition">
                {product.name}
              </div>
              <div className="flex items-center gap-1.5 mt-1 font-mono">
                <span className="text-xs font-bold text-bone-100">{formatPrice(price)}</span>
                {buyerMode === 'retail' && product.original_price > product.price && (
                  <span className="text-[10px] text-bone-500 line-through">{formatPrice(product.original_price)}</span>
                )}
                {discountPct > 0 && (
                  <span className="text-[9px] font-semibold text-olive-400 bg-olive-100 px-1.5 py-0.5 rounded">
                    -{discountPct}%
                  </span>
                )}
              </div>
            </div>
          </Link>

          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => addToCart(product, { size: product.sizes?.[0] || 'Unstitched' })}
            className="w-full h-9 rounded-lg bg-olive-400 hover:bg-olive-900 disabled:opacity-50 text-white text-[10px] font-bold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-1.5 active:scale-[0.98] transition"
          >
            <ShoppingBag size={13} />
            {product.stock <= 0 ? 'Sold Out' : buyerMode === 'wholesale' ? `Add Set (MOQ ${product.moq})` : 'Add to Bag'}
          </button>
        </div>
      ) : (
        <div className="p-3 bg-white mt-auto">
          <button
            type="button"
            onClick={() => onOpen(reel)}
            className="w-full h-9 rounded-lg border border-olive-400/40 text-olive-400 text-[10px] font-bold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-1.5 hover:bg-olive-100 transition"
          >
            <Eye size={13} /> Watch Reel
          </button>
        </div>
      )}
    </motion.div>
  )
}

export default function ReelsSection() {
  const { addToCart, formatPrice, getActivePrice } = useStore()
  const [reels, setReels] = useState([])
  const [products, setProducts] = useState([])
  const [activeReel, setActiveReel] = useState(null)
  const [paused, setPaused] = useState(false)
  const [muted, setMuted] = useState(false)
  const [storyPaused, setStoryPaused] = useState(false)
  const [frameIdx, setFrameIdx] = useState(0)
  const trackRef = useRef(null)

  useEffect(() => {
    const load = () => {
      fetchReels(false).then(setReels)
      fetchProducts().then(setProducts)
    }
    load()
    window.addEventListener('meera-db-updated', load)
    return () => window.removeEventListener('meera-db-updated', load)
  }, [])

  // Smooth auto-advance slideshow
  useEffect(() => {
    if (paused || activeReel || reels.length < 2) return
    const timer = setInterval(() => {
      const el = trackRef.current
      if (!el) return
      const step = Math.min(310, el.clientWidth * 0.78)
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 16) {
        el.scrollTo({ left: 0, behavior: 'smooth' })
      } else {
        el.scrollBy({ left: step, behavior: 'smooth' })
      }
    }, 4200)
    return () => clearInterval(timer)
  }, [paused, activeReel, reels.length])

  const activeIdx = activeReel ? reels.findIndex((r) => r.id === activeReel.id) : -1
  const linkedProduct = activeReel ? products.find((p) => p.id === activeReel.product_id) : null
  const embedUrl = activeReel ? getInstagramEmbedUrl(activeReel.instagram_url) : ''
  const storyFrames = activeReel
    ? [activeReel.poster_url, ...(linkedProduct?.images || [])].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i)
    : []

  useEffect(() => {
    setFrameIdx(0)
    setStoryPaused(false)
  }, [activeReel?.id])

  useEffect(() => {
    if (!activeReel || activeReel.video_url || embedUrl || storyPaused || reels.length < 2) return
    const ft = storyFrames.length > 1 ? setInterval(() => setFrameIdx((f) => (f + 1) % storyFrames.length), 2400) : null
    const nt = setTimeout(() => setActiveReel(reels[(activeIdx + 1) % reels.length]), 5200)
    return () => {
      if (ft) clearInterval(ft)
      clearTimeout(nt)
    }
  }, [activeReel, activeIdx, embedUrl, storyPaused, storyFrames.length, reels])

  const scrollTrack = (dir) => {
    const el = trackRef.current
    if (!el) return
    el.scrollBy({ left: dir * Math.min(320, el.clientWidth * 0.8), behavior: 'smooth' })
  }

  if (!reels.length) return null

  return (
    <section
      className="py-14 sm:py-22 bg-[#F8F8F4] border-y border-[#E6E8E0] overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-8 sm:mb-10">
          <div>
            <div className="eyebrow mb-2.5">
              <span className="h-2 w-2 rounded-full bg-olive-400 animate-pulse" />
              Watch &amp; Buy
            </div>
            <h2 className="font-serif text-4xl sm:text-5xl font-light text-bone-100 leading-none">
              Shop the <em className="italic text-olive-300">Reels</em>
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPaused((p) => !p)}
              className="h-9 px-3 rounded-full border border-[#D4D6CC] bg-white text-bone-200 hover:border-olive-400 hover:text-olive-400 inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider transition"
            >
              {paused ? <Play size={11} /> : <Pause size={11} />}
              {paused ? 'Auto' : 'Live'}
            </button>
            <button
              onClick={() => scrollTrack(-1)}
              className="h-9 w-9 rounded-full border border-[#D4D6CC] bg-white text-bone-100 hover:bg-olive-400 hover:text-white hover:border-olive-400 flex items-center justify-center transition"
              aria-label="Previous reel"
            >
              <ChevronLeft size={17} />
            </button>
            <button
              onClick={() => scrollTrack(1)}
              className="h-9 w-9 rounded-full border border-[#D4D6CC] bg-white text-bone-100 hover:bg-olive-400 hover:text-white hover:border-olive-400 flex items-center justify-center transition"
              aria-label="Next reel"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </Reveal>

        {/* Horizontal Shoppable Video Carousel */}
        <div
          ref={trackRef}
          className="flex gap-3.5 sm:gap-5 overflow-x-auto snap-x snap-mandatory pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar"
        >
          {reels.map((reel, idx) => (
            <ShoppableReelCard
              key={reel.id}
              reel={reel}
              product={products.find((p) => p.id === reel.product_id)}
              index={idx}
              onOpen={setActiveReel}
            />
          ))}
        </div>
      </div>

      {/* Fullscreen In-Site Shoppable Player Modal */}
      <AnimatePresence>
        {activeReel && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveReel(null)}
            className="fixed inset-0 z-[130] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4"
          >
            {reels.length > 1 && (
              <>
                <button
                  onClick={(e) => { e.stopPropagation(); setActiveReel(reels[(activeIdx - 1 + reels.length) % reels.length]) }}
                  className="hidden sm:flex absolute left-6 h-12 w-12 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#141714] items-center justify-center transition"
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setActiveReel(reels[(activeIdx + 1) % reels.length]) }}
                  className="hidden sm:flex absolute right-6 h-12 w-12 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#141714] items-center justify-center transition"
                >
                  <ChevronRight size={22} />
                </button>
              </>
            )}

            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[390px] aspect-[9/16] max-h-[90vh] rounded-2xl overflow-hidden bg-[#141714] shadow-2xl border border-white/15 flex flex-col"
            >
              {/* Story Progress Bars */}
              <div className="absolute top-2.5 inset-x-3 z-30 flex gap-1.5">
                {reels.map((r, i) => (
                  <div key={r.id} className="h-[2.5px] flex-1 bg-white/30 rounded-full overflow-hidden">
                    {i < activeIdx && <div className="h-full w-full bg-white" />}
                    {i === activeIdx && (
                      <motion.div
                        key={`p-${activeReel.id}-${storyPaused}`}
                        initial={{ width: activeReel.video_url || embedUrl ? '100%' : '0%' }}
                        animate={{ width: '100%' }}
                        transition={{ duration: activeReel.video_url || embedUrl || storyPaused ? 0 : 5.2, ease: 'linear' }}
                        className="h-full bg-white"
                      />
                    )}
                  </div>
                ))}
              </div>

              {/* Top Controls */}
              <div className="absolute top-6 right-3 z-30 flex items-center gap-1.5">
                {activeReel.video_url ? (
                  <button
                    onClick={() => setMuted((m) => !m)}
                    className="h-8 w-8 rounded-full bg-black/55 text-white hover:bg-white hover:text-black flex items-center justify-center transition"
                  >
                    {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                  </button>
                ) : !embedUrl ? (
                  <button
                    onClick={() => setStoryPaused((p) => !p)}
                    className="h-8 w-8 rounded-full bg-black/55 text-white hover:bg-white hover:text-black flex items-center justify-center transition"
                  >
                    {storyPaused ? <Play size={14} /> : <Pause size={14} />}
                  </button>
                ) : null}
                <button
                  onClick={() => setActiveReel(null)}
                  className="h-8 w-8 rounded-full bg-black/55 text-white hover:bg-white hover:text-black flex items-center justify-center transition"
                >
                  <X size={16} />
                </button>
              </div>

              {activeReel.video_url ? (
                <video
                  key={activeReel.video_url}
                  src={activeReel.video_url}
                  poster={activeReel.poster_url}
                  autoPlay
                  loop
                  muted={muted}
                  playsInline
                  controls
                  className="w-full h-full object-cover"
                />
              ) : embedUrl ? (
                <iframe
                  key={embedUrl}
                  src={embedUrl}
                  title={activeReel.title}
                  className="w-full h-full bg-white pt-10"
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <>
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={storyFrames[frameIdx] || activeReel.poster_url}
                      src={storyFrames[frameIdx] || activeReel.poster_url || '/images/prod-chiffon.jpg'}
                      alt={activeReel.title}
                      initial={{ opacity: 0.45, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1.12 }}
                      exit={{ opacity: 0.3 }}
                      transition={{ opacity: { duration: 0.4 }, scale: { duration: 5.2, ease: 'linear' } }}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  </AnimatePresence>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-black/30" />
                </>
              )}

              {!embedUrl && linkedProduct && (
                <div className="relative z-20 mt-auto p-4">
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-white text-[#141714] shadow-xl">
                    <img src={linkedProduct.images?.[0]} alt={linkedProduct.name} className="h-14 w-11 rounded-lg object-cover shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium line-clamp-1">{linkedProduct.name}</div>
                      <div className="font-mono text-xs font-bold text-olive-400 mt-0.5">{formatPrice(getActivePrice(linkedProduct))}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(linkedProduct, { size: linkedProduct.sizes?.[0] || 'Unstitched' })
                        setActiveReel(null)
                      }}
                      className="px-3.5 py-2.5 rounded-lg bg-olive-400 hover:bg-olive-900 text-white text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 shrink-0 transition"
                    >
                      <ShoppingBag size={12} /> Buy
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
