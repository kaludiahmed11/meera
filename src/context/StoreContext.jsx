import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { fetchSettings } from '../lib/api'
import { INITIAL_SETTINGS } from '../lib/localData'

const StoreContext = createContext(null)

const CURRENCY_META = {
  INR: { symbol: '₹', label: 'INR', flag: '🇮🇳' },
  USD: { symbol: '$', label: 'USD', flag: '🇺🇸' },
  GBP: { symbol: '£', label: 'GBP', flag: '🇬🇧' },
  AED: { symbol: 'AED ', label: 'AED', flag: '🇦🇪' },
}

export function StoreProvider({ children }) {
  const [settings, setSettings] = useState(INITIAL_SETTINGS)
  const [currency, setCurrency] = useState(() => localStorage.getItem('meera_currency') || 'INR')
  const [buyerMode, setBuyerMode] = useState(() => localStorage.getItem('meera_buyer_mode') || 'retail') // 'retail' | 'wholesale'
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('meera_cart') || '[]') } catch { return [] }
  })
  const [wishlist, setWishlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem('meera_wishlist') || '[]') } catch { return [] }
  })
  const [cartOpen, setCartOpen] = useState(false)
  const [inquiryOpen, setInquiryOpen] = useState(false)
  const [inquiryProduct, setInquiryProduct] = useState('')
  const [quickViewProduct, setQuickViewProduct] = useState(null)

  const refreshSettings = async () => {
    const s = await fetchSettings()
    if (s) setSettings(s)
  }

  useEffect(() => {
    refreshSettings()
    const onDbUpdate = () => refreshSettings()
    window.addEventListener('meera-db-updated', onDbUpdate)
    return () => window.removeEventListener('meera-db-updated', onDbUpdate)
  }, [])

  useEffect(() => { localStorage.setItem('meera_cart', JSON.stringify(cart)) }, [cart])
  useEffect(() => { localStorage.setItem('meera_wishlist', JSON.stringify(wishlist)) }, [wishlist])
  useEffect(() => { localStorage.setItem('meera_currency', currency) }, [currency])
  useEffect(() => { localStorage.setItem('meera_buyer_mode', buyerMode) }, [buyerMode])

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
    if (buyerMode === 'wholesale' && product.wholesale_price) return Number(product.wholesale_price)
    return Number(product.price || 0)
  }

  const addToCart = (product, { qty = 1, size = 'Unstitched', color = '' } = {}) => {
    if (product.stock <= 0) {
      toast.error('This piece is currently out of stock')
      return
    }
    const minQty = buyerMode === 'wholesale' ? Math.max(qty, product.moq || 1) : qty
    const unitPrice = getActivePrice(product)
    setCart(prev => {
      const idx = prev.findIndex(i => i.product_id === product.id && i.size === size && i.color === color)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = { ...next[idx], qty: Math.min(product.stock, next[idx].qty + minQty), price: unitPrice }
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
          qty: Math.min(product.stock, minQty),
          max_stock: product.stock,
          size,
          color: color || product.colors?.[0] || '',
          mode: buyerMode,
        },
      ]
    })
    toast.success(`Added to bag · ${buyerMode === 'wholesale' ? 'Wholesale rate' : 'Retail'}`)
    setCartOpen(true)
  }

  const updateCartQty = (idx, qty) => {
    setCart(prev => {
      const next = [...prev]
      if (qty <= 0) return next.filter((_, i) => i !== idx)
      next[idx] = { ...next[idx], qty: Math.min(next[idx].max_stock || 999, qty) }
      return next
    })
  }

  const removeFromCart = (idx) => setCart(prev => prev.filter((_, i) => i !== idx))
  const clearCart = () => setCart([])

  const toggleWishlist = (productId) => {
    setWishlist(prev => {
      const exists = prev.includes(productId)
      toast(exists ? 'Removed from wishlist' : 'Saved to wishlist', { icon: exists ? '✕' : '✦' })
      return exists ? prev.filter(id => id !== productId) : [...prev, productId]
    })
  }

  const openInquiry = (productName = '') => {
    setInquiryProduct(productName)
    setInquiryOpen(true)
  }

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart])
  const cartSubtotal = useMemo(() => cart.reduce((s, i) => s + i.price * i.qty, 0), [cart])

  const waLink = (msg) => {
    const num = (settings?.whatsapp || '919825100910').replace(/\D/g, '')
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
        quickViewProduct, setQuickViewProduct,
        waLink,
      }}
    >
      {children}
    </StoreContext.Provider>
  )
}

export const useStore = () => useContext(StoreContext)
