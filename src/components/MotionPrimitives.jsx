import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useMotionValue, useSpring } from 'framer-motion'

// ── Brand Logo Badge (blends cleanly directly on crisp white headers) ──
export function BrandLogo({ size = 'md', showText = true, subtitle = 'Couture & Export', light = false }) {
  const sizes = {
    sm: { box: 'h-9', text: 'text-base tracking-[0.24em]' },
    md: { box: 'h-11', text: 'text-lg tracking-[0.26em]' },
    lg: { box: 'h-14', text: 'text-2xl tracking-[0.28em]' },
  }[size]

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div className={`${sizes.box} rounded-sm flex items-center justify-center shrink-0 ${light ? 'bg-white px-2 py-1' : 'bg-white'}`}>
        <img src="/meera-logo.png" alt="Meera Enterprise ME logo" className="h-full w-auto object-contain" />
      </div>
      {showText && (
        <div className="leading-none">
          <div className={`font-serif font-semibold uppercase ${sizes.text} ${light ? 'text-white' : 'text-[#141714]'}`}>
            Meera
          </div>
          <div className={`text-[9px] font-semibold uppercase tracking-[0.32em] mt-1 ${light ? 'text-[#C5D8B6]' : 'text-olive-300'}`}>
            {subtitle}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Cinematic Preloader (fast, non-blocking) ───────────────────────────
export function Preloader({ onDone }) {
  const [done, setDone] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => { setDone(true); onDone?.() }, 420)
    return () => clearTimeout(t)
  }, [onDone])

  if (done) return null
  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: 0, transition: { duration: 0.25, delay: 0.15, ease: 'easeOut' } }}
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-white pointer-events-none"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center gap-5"
      >
        <div className="h-20 px-4 py-2 bg-white">
          <img src="/meera-logo.png" alt="Meera Enterprise" className="h-full w-auto object-contain" />
        </div>
        <div className="w-44 h-[1.5px] bg-olive-100 overflow-hidden rounded-full">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ duration: 0.85, ease: 'easeInOut' }}
            className="h-full w-full bg-gradient-to-r from-transparent via-olive-400 to-transparent"
          />
        </div>
        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.42em] text-olive-300">
          Meera Enterprise · Surat
        </p>
      </motion.div>
    </motion.div>
  )
}

// ── Scroll Reveal Wrapper ──────────────────────────────────────────────
export function Reveal({ children, delay = 0, y = 20, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.45, delay: Math.min(delay, 0.15), ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// ── Animated Counter Stat ──────────────────────────────────────────────
export function CounterStat({ target, suffix = '', label }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!inView) return
    let start = 0
    const duration = 1200
    const step = 16
    const inc = target / (duration / step)
    const timer = setInterval(() => {
      start += inc
      if (start >= target) {
        setCount(target)
        clearInterval(timer)
      } else {
        setCount(Math.floor(start))
      }
    }, step)
    return () => clearInterval(timer)
  }, [inView, target])

  return (
    <div ref={ref}>
      <div className="font-serif text-4xl sm:text-5xl font-light text-olive-300 tabular-nums leading-none">
        {count.toLocaleString()}{suffix}
      </div>
      <div className="text-[10px] uppercase tracking-[0.26em] text-bone-400 mt-2.5">
        {label}
      </div>
    </div>
  )
}

// ── Cursor Spotlight Card (Desktop hover only — zero mobile overhead) ──
export function SpotlightCard({ children, className = '' }) {
  const ref = useRef(null)
  const [pos, setPos] = useState({ x: -200, y: -200 })
  const [hovered, setHovered] = useState(false)

  const handleMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top })
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 hidden lg:block transition-opacity duration-300 z-0"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(300px circle at ${pos.x}px ${pos.y}px, rgba(46,79,36,0.06), transparent 70%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  )
}

// ── Floating Ambient Cursor Glow (Desktop) ─────────────────────────────
export function AmbientGlow() {
  const x = useMotionValue(-300)
  const y = useMotionValue(-300)
  const sx = useSpring(x, { stiffness: 120, damping: 24 })
  const sy = useSpring(y, { stiffness: 120, damping: 24 })

  useEffect(() => {
    const move = (e) => { x.set(e.clientX - 180); y.set(e.clientY - 180) }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [x, y])

  return (
    <motion.div
      style={{ x: sx, y: sy }}
      className="pointer-events-none fixed top-0 left-0 z-0 hidden lg:block h-[340px] w-[340px] rounded-full bg-olive-100/70 blur-[100px]"
    />
  )
}

// ── Format "*italic*" syntax into gold/olive italic HTML-free JSX ──────
export function FormattedTitle({ text }) {
  if (!text) return null
  const parts = String(text).split(/(\*[^*]+\*)/g)
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('*') && part.endsWith('*') ? (
          <em key={i} className="italic font-light text-[#CFE0C2]">
            {part.slice(1, -1)}
          </em>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  )
}
