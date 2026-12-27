import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import {
  ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Globe2,
  ShieldCheck, Sparkles, Truck, Layers, Star, MessageCircle,
} from 'lucide-react'
import { fetchHeroSlides, fetchProducts, fetchCategories, fetchBrands } from '../../lib/api'
import { useStore } from '../../context/StoreContext'
import Navbar from '../../components/shop/Navbar'
import Footer from '../../components/shop/Footer'
import ProductCard from '../../components/shop/ProductCard'
import ReelsSection from '../../components/shop/ReelsSection'
import { Reveal, CounterStat, FormattedTitle, SpotlightCard } from '../../components/MotionPrimitives'

const REVIEWS = [
  { text: 'Every Adan Libas & Ramsha catalog arrived sealed, original, and beautifully packed in Dubai within 4 days via DHL. Our boutique clients love the fabric finish.', name: 'Maryam Rashid', city: 'Dubai, UAE', role: 'Al-Noor Couture' },
  { text: 'The velvet bridal suits from Surat exceeded every expectation. Video inspection before dispatch gave us total confidence for our UK festive collection.', name: 'Hina Patel', city: 'Leicester, UK', role: 'Retail Partner' },
  { text: 'Transparent wholesale slabs, quick WhatsApp updates, and genuine Pakistani designer weaves. Meera Enterprise is our primary supplier every season.', name: 'Ayesha Shaikh', city: 'Surat, India', role: 'VIP Client' },
]

export default function HomePage() {
  const { settings, openInquiry, waLink, buyerMode, setBuyerMode } = useStore()
  const editorial = {
    image_url: '/images/prod-saree.jpg',
    badge_location: 'Chowk Bazar · Surat',
    badge_title: 'Direct Textile Hub Export',
    eyebrow: 'The Meera Enterprise Standard',
    title: 'Heritage Ethnic Wear,',
    highlight: 'Engineered for Global Trade.',
    description:
      'From single bridal ensembles to full container wholesale catalogs, Meera Enterprise connects international boutiques in the UAE, UK, USA, Canada, and across India directly with authentic Pakistani designer labels — backed by live video verification, custom stitching, and insured air dispatch.',
    ...(settings?.rates?.editorial || {}),
  }
  const [slides, setSlides] = useState([])
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [cur, setCur] = useState(0)
  const [filter, setFilter] = useState('all')
  const [brandFilter, setBrandFilter] = useState('all')
  const heroRef = useRef(null)

  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const heroImgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%'])
  const heroTextY = useTransform(scrollYProgress, [0, 1], ['0%', '28%'])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0])

  useEffect(() => {
    Promise.all([fetchHeroSlides(false), fetchProducts(), fetchCategories(), fetchBrands()]).then(
      ([s, p, c, b]) => {
        setSlides(s)
        setProducts(p)
        setCategories(c)
        setBrands(b)
      }
    )
    const refresh = () => {
      fetchHeroSlides(false).then(setSlides)
      fetchProducts().then(setProducts)
      fetchCategories().then(setCategories)
      fetchBrands().then(setBrands)
    }
    window.addEventListener('meera-db-updated', refresh)
    return () => window.removeEventListener('meera-db-updated', refresh)
  }, [])

  useEffect(() => {
    if (!slides.length) return
    const timer = setInterval(() => setCur((i) => (i + 1) % slides.length), 6500)
    return () => clearInterval(timer)
  }, [slides.length])

  const activeSlide = slides[cur]
  const filteredProducts = filter === 'all' ? products : products.filter((p) => p.category === filter)
  const catGrid = categories.slice(0, 5)
  const brandNames = brands.length ? brands.map(b => b.name) : ['Adan Libas', 'Charizma', 'Ramsha', 'Tawakkal', 'Nureh', 'Al-Zohaib', 'Azure', 'Sadabhar', 'Mariyam']

  // Brand-wise stats built from live products & brands (zero invented counts)
  const brandCards = (() => {
    const map = new Map()
    for (const b of brands) {
      map.set(b.name.toLowerCase(), { id: b.id, name: b.name, origin: b.origin || 'Pakistan', count: 0, image: '' })
    }
    for (const p of products) {
      if (!p.brand) continue
      const key = p.brand.toLowerCase()
      if (!map.has(key)) map.set(key, { id: `br-${key}`, name: p.brand, origin: 'Pakistan', count: 0, image: '' })
      const entry = map.get(key)
      entry.count += 1
      if (!entry.image && p.images?.[0]) entry.image = p.images[0]
    }
    return [...map.values()].filter((b) => b.count > 0).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
  })()

  const brandWiseProducts = brandFilter === 'all'
    ? products
    : products.filter((p) => (p.brand || '').toLowerCase() === brandFilter.toLowerCase())

  return (
    <div className="min-h-screen bg-obsidian-950 text-bone-100 relative overflow-x-clip">
      <Navbar />

      {/* ═══ 1. EDITORIAL HERO (Separate Clean Photo + Copy on Mobile, Full-Bleed on Desktop) ═══ */}
      <section ref={heroRef} className="relative bg-[#182414] overflow-hidden">
        {/* ── MOBILE HERO (< md): Zero cropping, model & copy completely separated ── */}
        <div className="md:hidden">
          {activeSlide && (
            <>
              <div className="relative w-full aspect-[4/3] bg-[#0F160C] overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={`m-${activeSlide.id}`}
                    src={activeSlide.image_url || '/images/hero-1.jpg'}
                    alt={activeSlide.title}
                    initial={{ opacity: 0.25 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0.25 }}
                    transition={{ duration: 0.55 }}
                    className="w-full h-full object-cover object-right-top"
                  />
                </AnimatePresence>
                <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#182414] to-transparent pointer-events-none" />
                {slides.length > 1 && (
                  <div className="absolute bottom-3 inset-x-4 z-10 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {slides.map((s, i) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setCur(i)}
                          aria-label={`Go to slide ${i + 1}`}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            i === cur ? 'w-7 bg-white' : 'w-2 bg-white/45'
                          }`}
                        />
                      ))}
                      <span className="font-mono text-[10px] text-white/90 ml-1">
                        0{cur + 1}/0{slides.length}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setCur((cur - 1 + slides.length) % slides.length)}
                        className="h-8 w-8 rounded-full border border-white/35 bg-black/40 backdrop-blur-sm text-white flex items-center justify-center"
                        aria-label="Previous slide"
                      >
                        <ChevronLeft size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setCur((cur + 1) % slides.length)}
                        className="h-8 w-8 rounded-full border border-white/35 bg-black/40 backdrop-blur-sm text-white flex items-center justify-center"
                        aria-label="Next slide"
                      >
                        <ChevronRight size={15} />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="px-5 pt-4 pb-8">
                <div className="inline-flex items-center gap-2.5 text-[9.5px] font-semibold uppercase tracking-[0.26em] text-[#CFE0C2] mb-2.5">
                  <span className="h-[1px] w-6 bg-[#CFE0C2]" />
                  <span>{activeSlide.eyebrow}</span>
                </div>
                <h1 className="font-serif text-[34px] leading-[1.06] font-light text-white">
                  <FormattedTitle text={activeSlide.title} />
                </h1>
                <p className="text-[13px] text-white/80 leading-relaxed mt-2.5 font-light">
                  {activeSlide.description}
                </p>
                <div className="grid grid-cols-2 gap-2.5 mt-5">
                  <Link
                    to={activeSlide.btn_link || '/shop'}
                    className="inline-flex items-center justify-center gap-1.5 bg-white text-[#182414] font-semibold uppercase tracking-[0.14em] text-[10px] py-3.5 px-3 text-center"
                  >
                    {activeSlide.btn_text || 'Explore'} <ArrowRight size={13} />
                  </Link>
                  <button
                    type="button"
                    onClick={() => openInquiry('')}
                    className="inline-flex items-center justify-center border border-white/55 text-white font-medium uppercase tracking-[0.14em] text-[10px] py-3.5 px-3 text-center"
                  >
                    {activeSlide.secondary_text || 'Export Quote'}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* ── DESKTOP HERO (md+): Full-bleed editorial parallax banner ── */}
        <div className="hidden md:block relative h-[82vh] min-h-[580px] max-h-[840px]">
          <AnimatePresence mode="wait">
            {activeSlide && (
              <motion.div
                key={activeSlide.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0"
              >
                <motion.div
                  style={{ y: heroImgY }}
                  initial={{ scale: 1.07 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 6.5, ease: 'easeOut' }}
                  className="absolute inset-0"
                >
                  <img
                    src={activeSlide.image_url || '/images/hero-1.jpg'}
                    alt={activeSlide.title}
                    className="w-full h-full object-cover object-top"
                  />
                </motion.div>
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(100deg, rgba(16,24,14,0.88) 0%, rgba(18,28,16,${activeSlide.overlay_opacity || 0.52}) 45%, rgba(16,24,14,0.12) 100%)`,
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            style={{ y: heroTextY, opacity: heroOpacity }}
            className="relative z-10 h-full max-w-[1440px] mx-auto px-8 flex flex-col justify-center"
          >
            {activeSlide && (
              <div className="max-w-2xl">
                <motion.div
                  key={`ey-${activeSlide.id}`}
                  initial={{ opacity: 0, x: -14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.55, delay: 0.12 }}
                  className="inline-flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.34em] text-[#CFE0C2] mb-5"
                >
                  <span className="h-[1px] w-10 bg-[#CFE0C2]" />
                  <span>{activeSlide.eyebrow}</span>
                </motion.div>

                <motion.h1
                  key={`ttl-${activeSlide.id}`}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="font-serif text-6xl lg:text-[80px] leading-[0.98] font-light tracking-[-0.02em] text-white"
                >
                  <FormattedTitle text={activeSlide.title} />
                </motion.h1>

                <motion.p
                  key={`desc-${activeSlide.id}`}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.35 }}
                  className="text-base text-white/85 leading-relaxed max-w-lg mt-6 font-light"
                >
                  {activeSlide.description}
                </motion.p>

                <motion.div
                  key={`btn-${activeSlide.id}`}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.48 }}
                  className="flex flex-wrap gap-3 mt-8"
                >
                  <Link
                    to={activeSlide.btn_link || '/shop'}
                    className="inline-flex items-center justify-center gap-2 bg-white text-[#182414] font-semibold uppercase tracking-[0.18em] text-[11px] px-7 py-3.5 hover:bg-[#E7F0E0] transition"
                  >
                    {activeSlide.btn_text || 'Explore Collection'} <ArrowRight size={14} />
                  </Link>
                  <button
                    type="button"
                    onClick={() => openInquiry('')}
                    className="inline-flex items-center justify-center gap-2 border border-white/60 text-white font-medium uppercase tracking-[0.18em] text-[11px] px-7 py-3.5 hover:bg-white/15 backdrop-blur-sm transition"
                  >
                    {activeSlide.secondary_text || 'Export Quote'}
                  </button>
                </motion.div>
              </div>
            )}
          </motion.div>

          {slides.length > 1 && (
            <div className="absolute bottom-7 inset-x-0 z-20 max-w-[1440px] mx-auto px-8 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {slides.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setCur(i)}
                    className="group relative h-6 flex items-center"
                    aria-label={`Go to slide ${i + 1}`}
                  >
                    <span className={`block h-[2px] transition-all duration-500 ${i === cur ? 'w-14 bg-white/35' : 'w-6 bg-white/30 group-hover:bg-white/60'}`}>
                      {i === cur && (
                        <motion.span
                          key={`prog-${cur}`}
                          initial={{ width: '0%' }}
                          animate={{ width: '100%' }}
                          transition={{ duration: 6.5, ease: 'linear' }}
                          className="block h-full bg-white"
                        />
                      )}
                    </span>
                  </button>
                ))}
                <span className="font-mono text-[11px] text-white/85 ml-2">
                  0{cur + 1} / 0{slides.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCur((cur - 1 + slides.length) % slides.length)}
                  className="h-10 w-10 border border-white/35 bg-black/30 backdrop-blur-md text-white hover:bg-white hover:text-[#182414] flex items-center justify-center transition"
                  aria-label="Previous slide"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setCur((cur + 1) % slides.length)}
                  className="h-10 w-10 border border-white/35 bg-black/30 backdrop-blur-md text-white hover:bg-white hover:text-[#182414] flex items-center justify-center transition"
                  aria-label="Next slide"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ═══ 2. TRUST / CAPABILITIES RIBBON ═══ */}
      <section className="border-y border-[#E5E7DF] bg-white">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#ECEEE7]">
          {[
            [Globe2, '40+ Countries Exported', 'DHL / FedEx air cargo from Surat'],
            [ShieldCheck, '100% Authentic Labels', 'Sealed designer catalogs only'],
            [Layers, 'Retail & Bulk Wholesale', 'Single pieces to full export sets'],
            [Truck, 'Express Dispatch', 'Video quality check before packing'],
          ].map(([Icon, title, sub]) => (
            <div key={title} className="flex items-center gap-3.5 px-5 sm:px-8 py-5 hover:bg-olive-500/[0.05] transition">
              <div className="h-10 w-10 rounded-lg border border-olive-400/25 bg-olive-400/10 flex items-center justify-center text-olive-300 shrink-0">
                <Icon size={18} />
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-bone-100">{title}</div>
                <div className="text-[11px] text-bone-400 mt-0.5">{sub}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══ 3. DESIGNER HOUSES DUAL MARQUEE ═══ */}
      <section className="py-10 bg-obsidian-950 overflow-hidden border-b border-olive-500/10">
        <div className="flex w-max animate-marquee-slow hover:[animation-play-state:paused]">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-12 pr-12">
              {brandNames.map((b) => (
                <Link
                  key={`${dup}-${b}`}
                  to={`/shop?brand=${encodeURIComponent(b)}`}
                  className="font-serif text-3xl sm:text-4xl italic font-light text-olive-300/60 hover:text-olive-200 transition whitespace-nowrap flex items-center gap-12"
                >
                  {b}
                  <span className="h-1.5 w-1.5 rotate-45 bg-olive-500/50" />
                </Link>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* ═══ 4. CATEGORY BENTO ARCHITECTURE ═══ */}
      <section className="py-14 sm:py-24 max-w-[1440px] mx-auto px-4 sm:px-8">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <div className="eyebrow mb-3">Curated Departments</div>
            <h2 className="font-serif text-4xl sm:text-6xl font-light leading-none">
              Crafted <em className="italic text-olive-300">Silhouettes</em>
            </h2>
          </div>
          <Link to="/shop" className="btn-olive-outline w-fit">
            Explore Full Catalogue <ArrowUpRight size={14} />
          </Link>
        </Reveal>

        <div className="grid grid-cols-2 md:grid-cols-4 md:grid-rows-2 gap-3 sm:gap-4 md:min-h-[580px]">
          {catGrid.map((cat, idx) => {
            const isMain = idx === 0
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.08 }}
                transition={{ duration: 0.55, delay: idx * 0.06 }}
                className={isMain ? 'col-span-2 md:row-span-2 h-[290px] sm:h-[360px] md:h-auto' : 'h-[210px] sm:h-[260px] md:h-auto'}
              >
                <Link
                  to={`/shop?category=${cat.slug}`}
                  className="group relative block w-full h-full overflow-hidden rounded-xl border border-olive-500/15 hover:border-olive-400/50 transition-all duration-500"
                >
                  <img
                    src={cat.image_url || '/images/prod-chiffon.jpg'}
                    alt={cat.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                  <div className="absolute top-4 right-4 h-10 w-10 rounded-full bg-white text-olive-900 flex items-center justify-center opacity-0 scale-75 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300 shadow-md">
                    <ArrowUpRight size={18} />
                  </div>
                  <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6">
                    <div className="h-[1px] w-0 bg-[#CFE0C2] group-hover:w-12 transition-all duration-500 mb-3" />
                    <h3 className={`font-serif font-light text-white ${isMain ? 'text-3xl sm:text-4xl' : 'text-2xl'}`}>
                      {cat.name}
                    </h3>
                    <p className="text-xs text-white/85 mt-1.5 line-clamp-2 max-w-sm">
                      {cat.description}
                    </p>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* Gold Hairline Divider */}
      <div className="max-w-[1440px] mx-auto px-6 sm:px-12"><div className="gold-divider" /></div>

      {/* ═══ 5. INTERACTIVE PRODUCT ARCHIVE ═══ */}
      <section className="py-14 sm:py-24 border-t border-olive-500/15 bg-obsidian-900/30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <div className="eyebrow mb-3"><Sparkles size={12} /> Meera Export Catalog</div>
              <h2 className="font-serif text-4xl sm:text-5xl font-light">
                Signature <em className="italic gold-shimmer-text">Arrivals</em>
              </h2>
            </div>

            {/* Pricing Mode Quick Toggle */}
            <div className="flex items-center gap-3 flex-wrap">
              <div className="inline-flex items-center p-1 rounded-full bg-obsidian-950 border border-olive-500/25">
                {['retail', 'wholesale'].map((m) => (
                  <button
                    key={m}
                    onClick={() => setBuyerMode(m)}
                    className={`px-4 py-1.5 rounded-full text-[10px] font-semibold uppercase tracking-[0.16em] transition ${
                      buyerMode === m ? 'bg-olive-400 text-white' : 'text-bone-400 hover:text-bone-100'
                    }`}
                  >
                    {m === 'wholesale' ? 'Wholesale Rates' : 'Retail Rates'}
                  </button>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Animated Filter Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar">
            {[
              ['all', 'All Pieces'],
              ...categories.slice(0, 6).map((c) => [c.slug, c.name]),
            ].map(([slug, label]) => (
              <button
                key={slug}
                onClick={() => setFilter(slug)}
                className={`relative px-4 py-2 rounded-full text-[11px] font-medium uppercase tracking-[0.15em] whitespace-nowrap border transition ${
                  filter === slug
                    ? 'border-olive-400 text-white bg-olive-400'
                    : 'border-[#DFE2D8] bg-white text-bone-300 hover:border-olive-400 hover:text-olive-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {filteredProducts.slice(0, 8).map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>

          <div className="text-center mt-14">
            <Link to="/shop" className="btn-olive-outline">
              View All {products.length} Designer Pieces <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══ 5B. BRAND CATEGORIES & BRAND-WISE COLLECTION ═══ */}
      {brandCards.length > 0 && (
        <section id="brands" className="py-14 sm:py-24 border-t border-olive-500/15 bg-white">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
            <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <div className="eyebrow mb-3">Designer Houses</div>
                <h2 className="font-serif text-4xl sm:text-5xl font-light">
                  Shop by <em className="italic gold-shimmer-text">Brand</em>
                </h2>
                <p className="text-sm text-bone-400 mt-2 max-w-xl">
                  Browse authentic sealed catalogs directly from top Pakistani designer houses.
                </p>
              </div>
              <Link to="/shop" className="btn-olive-outline w-fit">
                All {brandCards.length} Brands <ArrowUpRight size={14} />
              </Link>
            </Reveal>

            {/* Brand Category Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 mb-12">
              {brandCards.map((b, idx) => (
                <motion.div
                  key={b.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.08 }}
                  transition={{ duration: 0.45, delay: Math.min(idx * 0.04, 0.25) }}
                >
                  <Link
                    to={`/shop?brand=${encodeURIComponent(b.name)}`}
                    className="group relative block aspect-[4/5] overflow-hidden rounded-xl border border-[#E5E7DF] bg-obsidian-900 hover:border-olive-400/60 transition-all duration-400 shadow-sm"
                  >
                    <img
                      src={b.image || '/images/prod-chiffon.jpg'}
                      alt={b.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-white/95 text-olive-900 font-mono text-[9px] font-semibold uppercase tracking-wider shadow-sm">
                      {b.count} {b.count === 1 ? 'Design' : 'Catalogs'}
                    </div>
                    <div className="absolute bottom-0 inset-x-0 p-3.5 sm:p-4">
                      <div className="text-[9px] font-mono uppercase tracking-[0.2em] text-[#CFE0C2] mb-0.5">
                        {b.origin}
                      </div>
                      <h3 className="font-serif text-lg sm:text-xl font-light text-white leading-tight flex items-center justify-between gap-1">
                        <span className="truncate">{b.name}</span>
                        <ArrowUpRight size={15} className="shrink-0 opacity-75 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                      </h3>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>

            {/* Interactive Brand-Wise Product Showcase */}
            <div className="pt-8 border-t border-[#ECEEE7]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div className="text-[11px] font-mono font-semibold uppercase tracking-[0.22em] text-olive-300">
                  Browse Brand-Wise
                </div>
                {brandFilter !== 'all' && (
                  <Link
                    to={`/shop?brand=${encodeURIComponent(brandFilter)}`}
                    className="text-xs font-mono uppercase tracking-[0.14em] text-olive-400 hover:underline inline-flex items-center gap-1"
                  >
                    View all {brandFilter} <ArrowRight size={12} />
                  </Link>
                )}
              </div>

              <div className="flex gap-2 overflow-x-auto pb-4 mb-6 no-scrollbar">
                <button
                  type="button"
                  onClick={() => setBrandFilter('all')}
                  className={`px-4 py-2 rounded-full text-[11px] font-medium uppercase tracking-[0.14em] whitespace-nowrap border transition ${
                    brandFilter === 'all'
                      ? 'border-olive-400 text-white bg-olive-400'
                      : 'border-[#DFE2D8] bg-white text-bone-300 hover:border-olive-400 hover:text-olive-400'
                  }`}
                >
                  All Brands ({products.length})
                </button>
                {brandCards.map((b) => (
                  <button
                    key={`tab-${b.id}`}
                    type="button"
                    onClick={() => setBrandFilter(b.name)}
                    className={`px-4 py-2 rounded-full text-[11px] font-medium uppercase tracking-[0.14em] whitespace-nowrap border transition ${
                      brandFilter.toLowerCase() === b.name.toLowerCase()
                        ? 'border-olive-400 text-white bg-olive-400'
                        : 'border-[#DFE2D8] bg-white text-bone-300 hover:border-olive-400 hover:text-olive-400'
                    }`}
                  >
                    {b.name} ({b.count})
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                {brandWiseProducts.slice(0, 4).map((p, i) => (
                  <ProductCard key={`bw-${p.id}`} product={p} index={i} autoSlide={false} />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ═══ 6. INSTAGRAM REELS SLIDESHOW ═══ */}
      <ReelsSection />

      {/* ═══ 7. EDITORIAL ATELIER & LIVE STATS ═══ */}
      <section className="py-14 sm:py-24 max-w-[1440px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <Reveal className="lg:col-span-5 relative">
            <div className="aspect-[3/4] rounded-2xl overflow-hidden border border-[#E5E7DF] relative shadow-[0_24px_60px_-24px_rgba(20,23,20,0.22)]">
              <img src={editorial.image_url || '/images/prod-saree.jpg'} alt={editorial.badge_title || 'Meera Enterprise craftsmanship'} loading="lazy" decoding="async" className="w-full h-full object-cover object-top" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 bg-white/95 backdrop-blur-md border border-[#E5E7DF] rounded-xl p-4 flex items-center justify-between shadow-lg">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-olive-300">{editorial.badge_location}</div>
                  <div className="font-serif text-xl text-bone-100 mt-0.5">{editorial.badge_title}</div>
                </div>
                <Globe2 className="text-olive-400" size={24} />
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-7 lg:pl-8 space-y-7">
            <div className="eyebrow">{editorial.eyebrow}</div>
            <h2 className="font-serif text-4xl sm:text-6xl font-light leading-[1.05]">
              {editorial.title}<br />
              <em className="italic text-olive-300">{editorial.highlight}</em>
            </h2>
            <p className="text-bone-300/85 leading-relaxed max-w-xl">
              {editorial.description}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 py-8 border-y border-olive-500/20">
              <CounterStat target={42} suffix="+" label="Export Countries" />
              <CounterStat target={12500} suffix="+" label="Parcels Dispatched" />
              <CounterStat target={100} suffix="%" label="Original Catalogs" />
            </div>

            <div className="flex flex-wrap gap-3.5">
              <button onClick={() => openInquiry('')} className="btn-olive">
                Start Wholesale Inquiry <ArrowRight size={14} />
              </button>
              <a
                href={waLink('Hi Meera Enterprise! I would like to schedule a WhatsApp video call to see your latest collection.')}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost-dark"
              >
                <MessageCircle size={15} className="text-wa" /> Book Video Preview
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══ 7. TESTIMONIALS ═══ */}
      <section className="py-14 sm:py-24 border-t border-olive-500/15 bg-obsidian-900/35">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <Reveal className="text-center mb-14">
            <div className="eyebrow justify-center mb-3">Client Trust</div>
            <h2 className="font-serif text-4xl sm:text-5xl font-light">
              Preferred by <em className="italic text-olive-300">Boutiques Worldwide</em>
            </h2>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {REVIEWS.map((r, i) => (
              <Reveal key={r.name} delay={i * 0.1}>
                <SpotlightCard className="glass-card rounded-2xl p-7 h-full flex flex-col">
                  <div className="flex gap-1 text-brass mb-5">
                    {[...Array(5)].map((_, k) => <Star key={k} size={14} fill="currentColor" />)}
                  </div>
                  <p className="font-serif italic text-xl text-bone-100/95 leading-relaxed flex-1">
                    “{r.text}”
                  </p>
                  <div className="mt-6 pt-5 border-t border-olive-500/15 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold text-bone-100">{r.name}</div>
                      <div className="text-[11px] text-bone-400">{r.role} · {r.city}</div>
                    </div>
                    <span className="font-mono text-[9px] uppercase tracking-wider text-olive-300 border border-olive-500/25 px-2 py-1 rounded">
                      Verified
                    </span>
                  </div>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ 8. DRAMATIC EXPORT CTA BANNER ═══ */}
      <section className="relative py-16 sm:py-24 overflow-hidden border-t border-[#E5E7DF] bg-olive-100/50">
        <div className="pointer-events-none absolute inset-0 bg-grid-pattern opacity-60" />
        <div className="relative z-10 max-w-3xl mx-auto px-4 text-center space-y-6">
          <div className="eyebrow justify-center">Wholesale · Export · Retail</div>
          <h2 className="font-serif text-4xl sm:text-6xl font-light leading-tight text-bone-100">
            Ready to source <em className="italic text-olive-300">authentic couture</em> directly from Surat?
          </h2>
          <p className="text-bone-300 text-sm sm:text-base max-w-xl mx-auto">
            Receive today’s live catalog PDFs, wholesale MOQ slabs, and international shipping estimates straight on WhatsApp.
          </p>
          <div className="flex flex-wrap justify-center gap-3.5 pt-3">
            <a
              href={waLink('Hi Meera Enterprise! Please share today’s latest catalog PDF & wholesale rate card.')}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-wa text-white font-semibold uppercase tracking-[0.18em] text-[11px] px-8 py-4 hover:brightness-95 transition shadow-sm"
            >
              <MessageCircle size={16} /> Order on WhatsApp
            </a>
            <button onClick={() => openInquiry('')} className="btn-olive px-8 py-4">
              Request Export Rate Card
            </button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
