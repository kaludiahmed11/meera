import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Instagram } from 'lucide-react'
import { fetchReels } from '../../lib/api'
import { useStore } from '../../context/StoreContext'
import { Reveal } from '../MotionPrimitives'

function getDirectVideoUrl(reel) {
  const v = String(reel.video_url || '').trim()
  if (v) return v
  const ig = String(reel.instagram_url || '').trim()
  if (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(ig)) return ig
  return ''
}

function getInstagramEmbedUrl(url) {
  if (!url) return ''
  const match = String(url).match(/instagram\.com\/(?:reel|reels|p)\/([A-Za-z0-9_-]+)/i)
  if (!match) return ''
  return `https://www.instagram.com/reel/${match[1]}/embed/`
}

function shuffleReels(list) {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export default function ReelsSection() {
  const { settings } = useStore()
  const [reels, setReels] = useState([])
  const [paused, setPaused] = useState(false)
  const trackRef = useRef(null)
  const igHandle = (settings?.instagram || 'pakistanisuits_wholesaler').replace(/^@/, '')

  useEffect(() => {
    const load = () => fetchReels(false).then((list) => setReels(shuffleReels(list || [])))
    load()
    window.addEventListener('meera-db-updated', load)
    return () => window.removeEventListener('meera-db-updated', load)
  }, [])

  const scrollTrack = (dir) => {
    const el = trackRef.current
    if (!el) return
    const step = Math.min(340, el.clientWidth * 0.85)
    if (dir > 0 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 10) {
      el.scrollTo({ left: 0, behavior: 'smooth' })
    } else {
      el.scrollBy({ left: dir * step, behavior: 'smooth' })
    }
  }

  // Gentle non-stop auto-advance slideshow (pauses on hover/touch)
  useEffect(() => {
    if (paused || reels.length <= 1) return
    const t = setInterval(() => scrollTrack(1), 4500)
    return () => clearInterval(t)
  }, [paused, reels.length])

  if (!reels.length) return null

  const enriched = reels.map((r) => ({
    ...r,
    directVideo: getDirectVideoUrl(r),
    embedUrl: getDirectVideoUrl(r) ? '' : getInstagramEmbedUrl(r.instagram_url),
  }))

  return (
    <section className="py-14 sm:py-20 bg-[#F8F8F4] border-y border-[#E6E8E0] overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
        <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="eyebrow mb-2.5">
              <Instagram size={13} /> @{igHandle}
            </div>
            <h2 className="font-serif text-4xl sm:text-5xl font-light text-bone-100 leading-none">
              Watch Our <em className="italic gold-shimmer-text">Reels</em>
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

        {/* Non-Stop Looping Clean Reels Slideshow (ZERO headers, footers, or play/pause buttons for direct MP4 videos) */}
        <div
          ref={trackRef}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => setPaused(false)}
          className="flex gap-4 sm:gap-5 overflow-x-auto snap-x snap-mandatory pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar"
        >
          {enriched.map((reel) => {
            const igUrl = String(reel.instagram_url || '').trim()
            const hasIg = /^https?:\/\/(www\.)?instagram\.com\//i.test(igUrl)
            const CardTag = hasIg ? 'a' : (reel.product_id ? Link : 'div')
            const cardProps = hasIg
              ? { href: igUrl, target: '_blank', rel: 'noreferrer' }
              : reel.product_id
                ? { to: `/product/${reel.product_id}` }
                : {}
            return (
              <div
                key={reel.id}
                style={{ contain: 'layout paint' }}
                className="shrink-0 w-[76vw] sm:w-[295px] aspect-[9/16] max-h-[520px] snap-start rounded-2xl overflow-hidden bg-[#141714] border border-[#E4E6DE] shadow-[0_12px_36px_-18px_rgba(20,23,20,0.22)] relative"
              >
                {reel.directVideo ? (
                  <CardTag {...cardProps} className="block relative w-full h-full">
                    <video
                      src={reel.directVideo}
                      poster={reel.poster_url || undefined}
                      autoPlay
                      loop
                      muted
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                    <div className="pointer-events-none absolute bottom-0 inset-x-0 p-4 text-white">
                      {reel.title && <div className="font-serif text-lg font-medium leading-snug">{reel.title}</div>}
                      {reel.caption && <p className="text-[11px] text-white/80 mt-0.5 line-clamp-2">{reel.caption}</p>}
                    </div>
                  </CardTag>
                ) : reel.embedUrl ? (
                  <iframe
                    src={reel.embedUrl}
                    title={reel.title || 'Meera Enterprise Reel'}
                    className="w-full h-full border-0 bg-white"
                    allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                  />
                ) : (
                  <CardTag {...cardProps} className="block relative w-full h-full">
                    <img
                      src={reel.poster_url || '/images/prod-chiffon.jpg'}
                      alt={reel.title || 'Reel showcase'}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                    <div className="absolute bottom-0 inset-x-0 p-4 text-white">
                      <div className="font-serif text-lg font-medium leading-snug">{reel.title}</div>
                      {reel.caption && <p className="text-[11px] text-white/80 mt-1 line-clamp-2">{reel.caption}</p>}
                    </div>
                  </CardTag>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
