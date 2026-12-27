import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Instagram } from 'lucide-react'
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

  // Only show reels with a valid direct Instagram Reel embed code
  const playableReels = reels
    .map((r) => ({ ...r, embedUrl: getInstagramEmbedUrl(r.instagram_url) }))
    .filter((r) => Boolean(r.embedUrl))

  if (playableReels.length === 0) {
    return (
      <section className="py-14 sm:py-20 bg-[#F8F8F4] border-y border-[#E6E8E0]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 text-center space-y-3">
          <div className="eyebrow justify-center">
            <Instagram size={13} /> @{igHandle}
          </div>
          <h2 className="font-serif text-4xl sm:text-5xl font-light text-bone-100">
            Watch Our <em className="italic text-olive-300">Reels</em>
          </h2>
          <p className="text-xs text-bone-400">
            Paste your Instagram Reel URLs in the admin panel to display live playable reels right here.
          </p>
        </div>
      </section>
    )
  }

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

          {playableReels.length > 1 && (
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

        {/* Horizontal Swipeable Direct Instagram Reel Embed Slideshow */}
        <div
          ref={trackRef}
          className="flex gap-4 sm:gap-5 overflow-x-auto snap-x snap-mandatory pb-3 -mx-4 px-4 sm:mx-0 sm:px-0 no-scrollbar"
        >
          {playableReels.map((reel) => (
            <div
              key={reel.id}
              className="shrink-0 w-[86vw] sm:w-[328px] aspect-[9/15] max-h-[540px] snap-start rounded-2xl overflow-hidden bg-white border border-[#E4E6DE] shadow-[0_12px_36px_-18px_rgba(20,23,20,0.22)]"
            >
              <iframe
                src={reel.embedUrl}
                title={reel.title || 'Meera Enterprise Reel'}
                className="w-full h-full border-0 bg-white"
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
                allowFullScreen
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
