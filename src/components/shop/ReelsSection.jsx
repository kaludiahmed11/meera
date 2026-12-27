import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Instagram, Play } from 'lucide-react'
import { fetchReels } from '../../lib/api'
import { useStore } from '../../context/StoreContext'
import { Reveal } from '../MotionPrimitives'

function getInstagramEmbedUrl(url) {
  if (!url) return ''
  const match = String(url).match(/instagram\.com\/(?:reel|reels|p)\/([A-Za-z0-9_-]+)/i)
  if (!match) return ''
  return `https://www.instagram.com/reel/${match[1]}/embed/`
}

export default function ReelsSection() {
  const { settings } = useStore()
  const [reels, setReels] = useState([])
  const trackRef = useRef(null)
  const igHandle = (settings?.instagram || 'pakistanisuits_wholesaler').replace(/^@/, '')

  useEffect(() => {
    const load = () => fetchReels(false).then(setReels)
    load()
    window.addEventListener('meera-db-updated', load)
    return () => window.removeEventListener('meera-db-updated', load)
  }, [])

  const scrollTrack = (dir) => {
    const el = trackRef.current
    if (!el) return
    el.scrollBy({ left: dir * Math.min(340, el.clientWidth * 0.85), behavior: 'smooth' })
  }

  if (!reels.length) return null

  const enriched = reels.map((r) => ({ ...r, embedUrl: getInstagramEmbedUrl(r.instagram_url) }))

  return (
    <section className="py-14 sm:py-20 bg-[#F8F8F4] border-y border-[#E6E8E0] overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="eyebrow mb-2.5">
              <Instagram size={13} /> @{igHandle}
            </div>
            <h2 className="font-serif text-4xl sm:text-5xl font-light text-bone-100 leading-none">
              Watch Our <em className="italic text-olive-300">Reels</em>
            </h2>
          </div>

          {enriched.length > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollTrack(-1)}
                className="h-10 w-10 rounded-full border border-[#D4D6CC] bg-white text-bone-100 hover:bg-olive-400 hover:text-white hover:border-olive-400 flex items-center justify-center transition"
                aria-label="Previous reel"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => scrollTrack(1)}
                className="h-10 w-10 rounded-full border border-[#D4D6CC] bg-white text-bone-100 hover:bg-olive-400 hover:text-white hover:border-olive-400 flex items-center justify-center transition"
                aria-label="Next reel"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </Reveal>

        {/* Horizontal Swipeable Reels Slideshow (Direct Instagram Embed OR Showcase Card) */}
        <div
          ref={trackRef}
          className="flex gap-4 sm:gap-5 overflow-x-auto snap-x snap-mandatory pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar"
        >
          {enriched.map((reel) => (
            <div
              key={reel.id}
              style={{ contain: 'layout paint' }}
              className="shrink-0 w-[82vw] sm:w-[320px] aspect-[9/15] max-h-[540px] snap-start rounded-2xl overflow-hidden bg-[#141714] border border-[#E4E6DE] shadow-[0_12px_36px_-18px_rgba(20,23,20,0.22)] relative"
            >
              {reel.embedUrl ? (
                <iframe
                  src={reel.embedUrl}
                  title={reel.title || 'Meera Enterprise Reel'}
                  className="w-full h-full border-0 bg-white"
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
                  allowFullScreen
                  loading="lazy"
                />
              ) : (
                <div className="relative w-full h-full">
                  <img
                    src={reel.poster_url || '/images/prod-chiffon.jpg'}
                    alt={reel.title || 'Reel showcase'}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/25" />
                  <div className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-full bg-white/90 text-[#182414] text-[9px] font-mono font-semibold uppercase tracking-[0.14em]">
                    {reel.tag || 'Reel'}
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="h-14 w-14 rounded-full bg-white/90 text-[#1F3119] flex items-center justify-center shadow-lg">
                      <Play size={22} className="ml-0.5 fill-current" />
                    </span>
                  </div>
                  <div className="absolute bottom-0 inset-x-0 p-4 text-white">
                    <div className="font-serif text-xl font-medium leading-snug">{reel.title}</div>
                    {reel.caption && <p className="text-[11px] text-white/80 mt-1 line-clamp-2">{reel.caption}</p>}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
