import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { fetchSettings, fetchProducts } from '../lib/api'
import { INITIAL_SETTINGS } from '../lib/localData'
import { playAddToBag, playWishlist } from '../lib/sound'

const StoreContext = createContext(null)

const CURRENCY_META = {
  INR: { symbol: '₹', label: 'INR', flag: '🇮🇳' },
  USD: { symbol: '$', label: 'USD', flag: '🇺🇸' },
  GBP: { symbol: '£', label: 'GBP', flag: '🇬🇧' },
  AED: { symbol: 'AED ', label: 'AED', flag: '🇦🇪' },
}

// Safe localStorage helpers prevent mobile private-mode / quota crashes
function safeGet(key, fallback) {
  try {
    const val = window.localStorage.getItem(key)
    return val === null ? fallback : val
  } catch {
    return fallback
  }
}

function safeSet(key, value) {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    /* ignore storage quota / private mode errors */
  }
}

function safeJSON(key, fallback) {
  try {
    const raw = safeGet(key, '')
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function StoreProvider({ children }) {
  const [settings, setSettings] = useState(INITIAL_SETTINGS)
  const [currency, setCurrency] = useState(() => safeGet('meera_currency', 'INR'))
  const [buyerMode, setBuyerModeState] = useState(() => safeGet('meera_buyer_mode', 'retail'))
  const [cart, setCart] = useState(() => {
    const parsed = safeJSON('meera_cart', [])
    return Array.isArray(parsed) ? parsed : []
  })
  const [wishlist, setWishlist] = useState(() => {
    const parsed = safeJSON('meera_wishlist', [])
    return Array.isArray(parsed) ? parsed : []
  })
  const [cartOpen, setCartOpen] = useState(false)
  const [inquiryOpen, setInquiryOpen] = useState(false)
  const [inquiryProduct, setInquiryProduct] = useState('')

  const refreshSettings = async () => {
    try {
      const s = await fetchSettings()
      if (s) setSettings(s)
    } catch { /* keep defaults */ }
  }

  useEffect(() => {
    refreshSettings()
    const onDbUpdate = () => refreshSettings()
    window.addEventListener('meera-db-updated', onDbUpdate)
    return () => window.removeEventListener('meera-db-updated', onDbUpdate)
  }, [])

  useEffect(() => { safeSet('meera_cart', JSON.stringify(cart)) }, [cart])
  useEffect(() => { safeSet('meera_wishlist', JSON.stringify(wishlist)) }, [wishlist])
  useEffect(() => { safeSet('meera_currency', currency) }, [currency])
  useEffect(() => { safeSet('meera_buyer_mode', buyerMode) }, [buyerMode])

  // Switching Retail <-> Wholesale reprices existing cart items & enforces MOQ
  const setBuyerMode = async (nextMode) => {
    if (nextMode === buyerMode) return
    setBuyerModeState(nextMode)
    if (cart.length === 0) return
    try {
      const allProducts = await fetchProducts()
      setCart((prev) =>
        prev.map((item) => {
          const p = allProducts.find((x) => x.id === item.product_id)
          if (!p) return { ...item, mode: nextMode }
          const unitPrice = nextMode === 'wholesale' && p.wholesale_price ? Number(p.wholesale_price) : Number(p.price || item.price)
          const moq = Number(p.moq || 1)
          const maxStock = Number(p.stock ?? item.max_stock ?? 999)
          const minQty = nextMode === 'wholesale' ? Math.min(moq, maxStock || moq) : 1
          return {
            ...item,
            price: unitPrice,
            moq,
            max_stock: maxStock,
            qty: Math.max(minQty, Math.min(maxStock || 999, item.qty)),
            mode: nextMode,
          }
        })
      )
      toast(`Bag updated to ${nextMode === 'wholesale' ? 'Wholesale Export' : 'Retail'} rates`, { icon: '✦' })
    } catch { /* non-blocking */ }
  }

  const formatPrice = (inrAmount) => {
    const num = Number(inrAmount || 0)
    const rate = settings?.rates?.[currency] || 1
    const meta = CURRENCY_META[currency] || CURRENCY_META.INR
    const converted = num * rate
    return currency === 'INR'
      ? `${meta.symbol}${Math.round(converted).toLocaleString('en-IN')}`
      : `${meta.symbol}${converted.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`
  }

  const getActivePrice = (product) => {
    if (!product) return 0
    if (buyerMode === 'wholesale' && product.wholesale_price) return Number(product.wholesale_price)
    return Number(product.price || 0)
  }

  const addToCart = (product, { qty = 1, size = 'Unstitched', color = '' } = {}) => {
    if (!product) return
    const maxStock = Number(product.stock || 0)
    if (maxStock <= 0) {
      toast.error('This piece is currently out of stock')
      return
    }
    const moq = Number(product.moq || 1)
    const desiredQty = buyerMode === 'wholesale' ? Math.max(Number(qty || 1), Math.min(moq, maxStock)) : Number(qty || 1)
    const unitPrice = getActivePrice(product)

    setCart((prev) => {
      const idx = prev.findIndex((i) => i.product_id === product.id && i.size === size && i.color === (color || product.colors?.[0] || ''))
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = {
          ...next[idx],
          qty: Math.min(maxStock, next[idx].qty + desiredQty),
          price: unitPrice,
          moq,
          max_stock: maxStock,
          mode: buyerMode,
        }
        return next
      }
      return [
        ...prev,
        {
          product_id: product.id,
          sku: product.sku,
          name: product.name,
          brand: product.brand,
          image: product.images?.[0] || '/images/prod-chiffon.jpg',
          price: unitPrice,
          qty: Math.min(maxStock, desiredQty),
          moq,
          max_stock: maxStock,
          size,
          color: color || product.colors?.[0] || '',
          mode: buyerMode,
        },
      ]
    })
    playAddToBag()
    toast.success(`Added to bag · ${buyerMode === 'wholesale' ? 'Wholesale rate' : 'Retail'}`)
    setCartOpen(true)
  }

  const updateCartQty = (idx, qty) => {
    setCart((prev) => {
      const item = prev[idx]
      if (!item) return prev
      const maxStock = Number(item.max_stock || 999)
      if (qty <= 0) return prev.filter((_, i) => i !== idx)
      const minQty = buyerMode === 'wholesale' ? Math.min(Number(item.moq || 1), maxStock) : 1
      if (qty < minQty) {
        toast.error(`Minimum wholesale order is ${minQty} pcs (tap trash icon to remove)`)
        return prev
      }
      if (qty > maxStock) {
        toast.error(`Only ${maxStock} pcs available in stock`)
        return prev
      }
      const next = [...prev]
      next[idx] = { ...item, qty }
      return next
    })
  }

  const removeFromCart = (idx) => setCart((prev) => prev.filter((_, i) => i !== idx))
  const clearCart = () => setCart([])

  const toggleWishlist = (productId) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId)
      playWishlist()
      toast(exists ? 'Removed from wishlist' : 'Saved to wishlist', { icon: exists ? '✕' : '✦' })
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId]
    })
  }

  const openInquiry = (productName = '') => {
    setInquiryProduct(productName)
    setInquiryOpen(true)
  }

  const cartCount = useMemo(() => cart.reduce((s, i) => s + Number(i.qty || 0), 0), [cart])
  const cartSubtotal = useMemo(() => cart.reduce((s, i) => s + Number(i.price || 0) * Number(i.qty || 0), 0), [cart])

  const waLink = (msg) => {
    const num = (settings?.whatsapp || '918141613360').replace(/\D/g, '')
    return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`
  }

  return (
    <StoreContext.Provider
      value={{
        settings, refreshSettings,
        currency, setCurrency, CURRENCY_META, formatPrice,
        buyerMode, setBuyerMode, getActivePrice,
        cart, cartCount, cartSubtotal, cartOpen, setCartOpen,
        addToCart, updateCartQty, removeFromCart, clearCart,
        wishlist, toggleWishlist,
        inquiryOpen, setInquiryOpen, inquiryProduct, openInquiry,
        waLink,
      }}
    >
      {children}
    </StoreContext.Provider>
  )
}

export const useStore = () => useContext(StoreContext)
