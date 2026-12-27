import { useEffect, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, ShoppingBag, Heart, Menu, X, Globe, Sparkles, ArrowRight, Volume2, VolumeX } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import { BrandLogo } from '../MotionPrimitives'
import { fetchProducts } from '../../lib/api'
import { isSoundEnabled, toggleSound, playWhoosh } from '../../lib/sound'

export default function Navbar() {
  const {
    settings, currency, setCurrency, CURRENCY_META,
    buyerMode, setBuyerMode, cartCount, setCartOpen, wishlist, openInquiry, waLink, formatPrice,
  } = useStore()
  const [scrolled, setScrolled] = useState(false)
  const [scrollPct, setScrollPct] = useState(0)
  const [soundOn, setSoundOn] = useState(isSoundEnabled)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const fn = () => {
      setScrolled(window.scrollY > 40)
      const docH = document.documentElement.scrollHeight - window.innerHeight
      setScrollPct(docH > 0 ? Math.min(100, (window.scrollY / docH) * 100) : 0)
    }
    const syncSound = () => setSoundOn(isSoundEnabled())
    window.addEventListener('scroll', fn, { passive: true })
    window.addEventListener('meera-sound-changed', syncSound)
    return () => {
      window.removeEventListener('scroll', fn)
      window.removeEventListener('meera-sound-changed', syncSound)
    }
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    if (!query.trim()) { setSearchResults([]); return }
    const t = setTimeout(async () => {
      const list = await fetchProducts({ search: query.trim() })
      setSearchResults(list.slice(0, 6))
    }, 180)
    return () => clearTimeout(t)
  }, [query])

  const navLinks = [
    { label: 'Atelier', to: '/' },
    { label: 'Catalogue', to: '/shop' },
    { label: 'Pakistani Suits', to: '/shop?category=pakistani-suits' },
    { label: 'Bridal', to: '/shop?category=bridal-lehengas' },
    { label: 'Wholesale', to: '/wholesale' },
  ]

  return (
    <>
      {/* Animated Announcement Marquee */}
      <div className="relative z-40 bg-olive-950 overflow-hidden py-1.5 sm:py-2 border-b border-[#C5A059]/40">
        <div className="flex w-max animate-marquee-slow hover:[animation-play-state:paused]">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 sm:gap-10 pr-8 sm:pr-10 text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.22em] sm:tracking-[0.26em] text-[#E4ECE0]">
              <span>{settings.announcement}</span>
              <span className="text-[#8FB07C]">◆</span>
              <span>Adan Libas · Charizma · Ramsha · Tawakkal · Nureh · Al-Zohaib</span>
              <span className="text-[#8FB07C]">◆</span>
              <span>Use code <strong className="text-white font-mono">MEERA10</strong> for 10% Off</span>
              <span className="text-[#8FB07C]">◆</span>
              <span>Direct Export: DHL / FedEx Air Cargo</span>
              <span className="text-[#8FB07C]">◆</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Sticky Header */}
      <header
        className={`sticky top-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'bg-white/95 backdrop-blur-xl border-b border-[#E3E5DC] shadow-[0_8px_30px_rgba(20,23,20,0.06)]'
            : 'bg-white/90 backdrop-blur-md border-b border-[#ECEEE7]'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-3 sm:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Mobile Menu + Logo */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={() => setMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 text-bone-200 hover:text-olive-300 transition shrink-0"
              aria-label="Open menu"
            >
              <Menu size={21} />
            </button>
            <Link to="/" className="shrink-0">
              <div className="sm:hidden">
                <BrandLogo size="sm" subtitle="Export" />
              </div>
              <div className="hidden sm:block">
                <BrandLogo size="md" subtitle="Enterprise · Export" />
              </div>
            </Link>
          </div>

          {/* Center Nav */}
          <nav className="hidden lg:flex items-center gap-7">
            {navLinks.map((l) => {
              const active = location.pathname + location.search === l.to || (l.to === '/' && location.pathname === '/')
              return (
                <Link
                  key={l.to}
                  to={l.to}
                  className={`relative text-[11px] font-medium uppercase tracking-[0.22em] py-1 transition-colors ${
                    active ? 'text-olive-300' : 'text-bone-300 hover:text-bone-100'
                  }`}
                >
                  {l.label}
                  {active && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-olive-400"
                    />
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Retail / Wholesale Export Toggle */}
            <div className="hidden xl:flex items-center bg-obsidian-900 border border-[#DFE2D8] rounded-full p-0.5">
              {['retail', 'wholesale'].map((m) => (
                <button
                  key={m}
                  onClick={() => setBuyerMode(m)}
                  className={`relative px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.15em] rounded-full transition-colors ${
                    buyerMode === m ? 'text-white' : 'text-bone-400 hover:text-bone-100'
                  }`}
                >
                  {buyerMode === m && (
                    <motion.span
                      layoutId="mode-pill"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      className="absolute inset-0 bg-olive-400 rounded-full"
                    />
                  )}
                  <span className="relative z-10">{m === 'wholesale' ? 'Export / B2B' : 'Retail'}</span>
                </button>
              ))}
            </div>

            {/* Currency Switcher */}
            <div className="hidden sm:flex items-center gap-1 bg-obsidian-900 border border-olive-500/20 rounded-lg px-2 py-1.5">
              <Globe size={13} className="text-olive-400" />
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                aria-label="Select currency"
                className="bg-transparent text-[11px] font-mono text-bone-100 focus:outline-none cursor-pointer"
              >
                {Object.entries(CURRENCY_META).map(([code, m]) => (
                  <option key={code} value={code} className="bg-obsidian-900 text-bone-100">
                    {code} ({m.symbol.trim()})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setSoundOn(toggleSound())}
              className="p-2 sm:p-2.5 rounded-full text-bone-200 hover:text-[#9B7835] hover:bg-[#F9F4E8] transition"
              title={soundOn ? 'Mute sound effects' : 'Enable sound effects'}
              aria-label={soundOn ? 'Mute sound effects' : 'Enable sound effects'}
            >
              {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} className="text-bone-500" />}
            </button>

            <button
              onClick={() => { playWhoosh(); setSearchOpen(true) }}
              className="p-2 sm:p-2.5 rounded-full text-bone-200 hover:text-olive-300 hover:bg-olive-100 transition"
              aria-label="Search products"
            >
              <Search size={18} />
            </button>

            <Link
              to="/shop?wishlist=1"
              className="relative hidden sm:flex p-2.5 rounded-full text-bone-200 hover:text-olive-300 hover:bg-olive-500/10 transition"
              aria-label="Wishlist"
            >
              <Heart size={18} />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 h-4 min-w-[16px] px-1 rounded-full bg-olive-400 text-white text-[9px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              onClick={() => setCartOpen(true)}
              className="relative flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-full bg-olive-400 text-white hover:bg-olive-900 transition shadow-sm"
              aria-label="Open bag"
            >
              <ShoppingBag size={15} />
              <span className="text-[11px] font-mono font-semibold">{cartCount}</span>
            </button>
          </div>
        </div>
        {/* Subtle Champagne Gold Scroll Progress Line */}
        <div className="h-[2px] w-full bg-transparent overflow-hidden">
          <div
            className="h-full gold-hairline transition-[width] duration-150 ease-out"
            style={{ width: `${scrollPct}%`, background: 'linear-gradient(90deg, #9B7835, #C5A059, #E8D5A3, #9B7835)' }}
          />
        </div>
      </header>

      {/* Search Command Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-start justify-center pt-24 px-4"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl glass-dark rounded-2xl overflow-hidden shadow-2xl"
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  navigate(`/shop?search=${encodeURIComponent(query)}`)
                  setSearchOpen(false)
                }}
                className="flex items-center gap-3 px-6 py-4 border-b border-olive-500/20"
              >
                <Search size={18} className="text-olive-400 shrink-0" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search Pakistani suits, Adan Libas, velvet, SKU…"
                  className="w-full bg-transparent text-lg font-serif text-bone-100 placeholder:text-bone-500 focus:outline-none"
                />
                <button type="button" onClick={() => setSearchOpen(false)} className="text-bone-400 hover:text-bone-100">
                  <X size={20} />
                </button>
              </form>
              <div className="p-4 max-h-[60vh] overflow-y-auto">
                {!query.trim() ? (
                  <div className="flex flex-wrap gap-2 p-2">
                    <span className="w-full text-[10px] uppercase tracking-[0.25em] text-bone-500 mb-1">Popular Searches</span>
                    {['Adan Libas', 'Bridal Lehenga', 'Velvet', 'Ramsha Lawn', 'Tawakkal Saree', 'Charizma'].map((tag) => (
                      <button
                        key={tag}
                        onClick={() => setQuery(tag)}
                        className="px-3 py-1.5 rounded-full border border-olive-500/25 text-xs text-olive-200 hover:bg-olive-400/15 transition"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                ) : searchResults.length === 0 ? (
                  <p className="text-center text-sm text-bone-400 py-8">No pieces matched “{query}”.</p>
                ) : (
                  <div className="space-y-2">
                    {searchResults.map((p) => (
                      <Link
                        key={p.id}
                        to={`/product/${p.id}`}
                        className="flex items-center gap-4 p-2 rounded-xl hover:bg-olive-500/10 transition"
                      >
                        <img src={p.images?.[0]} alt={p.name} className="w-12 h-14 object-cover rounded-lg border border-olive-500/20" />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-mono text-olive-300">{p.brand} · {p.sku}</div>
                          <div className="text-sm text-bone-100 truncate">{p.name}</div>
                        </div>
                        <div className="text-sm font-mono text-olive-200">{formatPrice(p.price)}</div>
                        <ArrowRight size={14} className="text-olive-400" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm lg:hidden"
            onClick={() => setMenuOpen(false)}
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="w-[82vw] max-w-xs h-full bg-obsidian-950 border-r border-olive-500/20 p-6 flex flex-col"
            >
              <div className="flex items-center justify-between pb-6 border-b border-olive-500/15">
                <BrandLogo size="sm" />
                <button onClick={() => setMenuOpen(false)} className="text-bone-400 hover:text-bone-100">
                  <X size={22} />
                </button>
              </div>
              <div className="flex gap-2 mt-5 p-1 bg-obsidian-900 rounded-lg border border-[#DFE2D8]">
                {['retail', 'wholesale'].map((m) => (
                  <button
                    key={m}
                    onClick={() => setBuyerMode(m)}
                    className={`flex-1 py-2 text-[10px] font-semibold uppercase tracking-[0.15em] rounded-md transition ${
                      buyerMode === m ? 'bg-olive-400 text-white' : 'text-bone-400'
                    }`}
                  >
                    {m === 'wholesale' ? 'Export B2B' : 'Retail'}
                  </button>
                ))}
              </div>
              <nav className="mt-6 flex flex-col">
                {navLinks.map((l) => (
                  <Link
                    key={l.to}
                    to={l.to}
                    className="font-serif text-2xl font-light text-bone-100 hover:text-olive-300 py-3 border-b border-olive-500/10 transition"
                  >
                    {l.label}
                  </Link>
                ))}
                <Link
                  to="/shop?wishlist=1"
                  className="font-serif text-2xl font-light text-bone-100 hover:text-olive-300 py-3 border-b border-olive-500/10 flex items-center justify-between transition"
                >
                  <span>Wishlist</span>
                  {wishlist.length > 0 && (
                    <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-olive-400/20 text-olive-200">
                      {wishlist.length}
                    </span>
                  )}
                </Link>
              </nav>
              <div className="mt-5 flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-obsidian-900 border border-olive-500/20">
                <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-bone-400">
                  <Globe size={13} className="text-olive-400" /> Currency
                </span>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  aria-label="Select currency"
                  className="bg-transparent text-xs font-mono text-olive-200 focus:outline-none"
                >
                  {Object.entries(CURRENCY_META).map(([code, m]) => (
                    <option key={code} value={code} className="bg-obsidian-900 text-bone-100">
                      {code} ({m.symbol.trim()})
                    </option>
                  ))}
                </select>
              </div>
              <div className="mt-auto space-y-3">
                <button onClick={() => { setMenuOpen(false); openInquiry('') }} className="btn-olive-outline w-full">
                  <Sparkles size={14} /> Bulk Quote
                </button>
                <a
                  href={waLink('Hi Meera Enterprise! I would like to view your latest ethnic couture catalog.')}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-wa text-white font-semibold uppercase tracking-[0.18em] text-[11px] py-3.5"
                >
                  Chat on WhatsApp
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
