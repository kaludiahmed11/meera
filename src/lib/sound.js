// Ultra-lightweight Web Audio API luxury tactile sound engine (0 KB downloads, zero lag)
const STORAGE_KEY = 'meera_sound_enabled'

let ctx = null

function getCtx() {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return null
    ctx = new AudioCtx()
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {})
  }
  return ctx
}

export function isSoundEnabled() {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return v === null ? true : v === '1'
  } catch {
    return true
  }
}

export function setSoundEnabled(enabled) {
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0')
    window.dispatchEvent(new Event('meera-sound-changed'))
  } catch {
    /* ignore */
  }
}

export function toggleSound() {
  const next = !isSoundEnabled()
  setSoundEnabled(next)
  if (next) playClick()
  return next
}

function playTone(freq, endFreq, duration, volume = 0.045, type = 'sine', delay = 0) {
  if (!isSoundEnabled()) return
  try {
    const ac = getCtx()
    if (!ac) return
    const now = ac.currentTime + delay
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration)
    }
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(volume, now + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
    osc.connect(gain)
    gain.connect(ac.destination)
    osc.start(now)
    osc.stop(now + duration + 0.02)
  } catch {
    /* ignore audio errors on restricted devices */
  }
}

export function playClick() {
  playTone(620, 420, 0.06, 0.028, 'triangle')
}

export function playAddToBag() {
  // Warm champagne-brass two-note chime
  playTone(587.33, 587.33, 0.24, 0.04, 'sine', 0)
  playTone(880, 880, 0.34, 0.032, 'sine', 0.075)
}

export function playWishlist() {
  // Soft crystal sparkle
  playTone(784, 1046.5, 0.22, 0.03, 'sine', 0)
}

export function playWhoosh() {
  playTone(220, 440, 0.14, 0.02, 'sine', 0)
}
