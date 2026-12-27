import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, Trash2, Plus, Minus, Tag, ArrowRight, CheckCircle2, Truck, ShoppingBag } from 'lucide-react'
import toast from 'react-hot-toast'
import { useStore } from '../../context/StoreContext'
import { validateCoupon, submitOrder } from '../../lib/api'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function CartDrawer() {
  const {
    cart, cartOpen, setCartOpen, cartSubtotal, updateCartQty, removeFromCart,
    clearCart, formatPrice, settings, currency, buyerMode, waLink,
  } = useStore()

  const [step, setStep] = useState('bag') // 'bag' | 'checkout' | 'done'
  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [placedOrder, setPlacedOrder] = useState(null)
  const [errors, setErrors] = useState({})
  const [form, setForm] = useState({
    customer_name: '', customer_phone: '', customer_email: '',
    customer_city: '', customer_country: 'India', address: '',
    payment_method: 'whatsapp', notes: '',
  })

  // Re-validate or clear coupon automatically when cart subtotal or buyerMode changes
  useEffect(() => {
    if (!appliedCoupon) return
    if (cart.length === 0 || cartSubtotal <= 0) {
      setAppliedCoupon(null)
      return
    }
    let cancelled = false
    validateCoupon(appliedCoupon.code, cartSubtotal, buyerMode)
      .then((res) => { if (!cancelled) setAppliedCoupon(res) })
      .catch((err) => {
        if (!cancelled) {
          setAppliedCoupon(null)
          toast.error(`Coupon ${appliedCoupon.code} removed: ${err.message}`)
        }
      })
    return () => { cancelled = true }
  }, [cartSubtotal, buyerMode, cart.length, appliedCoupon?.code])

  const discount = appliedCoupon?.discount || 0
  const afterDiscount = Math.max(0, cartSubtotal - discount)
  const freeMin = Number(settings?.free_shipping_min || 4999)
  const shipping = afterDiscount === 0 || afterDiscount >= freeMin ? 0 : Number(settings?.shipping_flat || 150)
  const tax = form.customer_country === 'India' ? Math.round((afterDiscount * Number(settings?.gst_percent || 0)) / 100) : 0
  const grandTotal = afterDiscount + shipping + tax
  const freeProgress = Math.min(100, Math.round((afterDiscount / freeMin) * 100))

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase()
    if (!code) {
      toast.error('Enter a coupon code first')
      return
    }
    try {
      const res = await validateCoupon(code, cartSubtotal, buyerMode)
      setAppliedCoupon(res)
      toast.success(`Applied ${res.code} (-${formatPrice(res.discount)})`)
    } catch (err) {
      toast.error(err.message)
      setAppliedCoupon(null)
    }
  }

  const validateForm = () => {
    const next = {}
    const name = form.customer_name.trim()
    const digits = form.customer_phone.replace(/\D/g, '')
    const email = form.customer_email.trim()
    const address = form.address.trim()

    if (name.length < 2) next.customer_name = 'Enter your full name'
    if (digits.length < 7 || digits.length > 15) next.customer_phone = 'Enter a valid phone / WhatsApp number (7–15 digits)'
    if (email && !EMAIL_RE.test(email)) next.customer_email = 'Enter a valid email address'
    if (address.length < 6) next.address = 'Enter your delivery address'

    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault()
    if (!validateForm()) {
      toast.error('Please fix the highlighted fields')
      return
    }
    setSubmitting(true)
    try {
      const payload = {
        ...form,
        customer_name: form.customer_name.trim(),
        customer_phone: form.customer_phone.trim(),
        customer_email: form.customer_email.trim(),
        customer_city: form.customer_city.trim(),
        address: form.address.trim(),
        notes: form.notes.trim(),
        order_type: buyerMode,
        currency,
        subtotal: cartSubtotal,
        discount_amount: discount,
        coupon_code: appliedCoupon?.code || '',
        shipping_amount: shipping,
        tax_amount: tax,
        total_amount: grandTotal,
        items: cart.map((i) => ({
          product_id: i.product_id, name: i.name, qty: i.qty, price: i.price, size: i.size, color: i.color,
        })),
      }
      const order = await submitOrder(payload)
      setPlacedOrder(order)
      clearCart()
      setAppliedCoupon(null)
      setCouponInput('')
      setErrors({})
      setStep('done')
      toast.success(`Order ${order.order_number} confirmed!`)
    } catch (err) {
      toast.error(err.message || 'Could not place order')
    } finally {
      setSubmitting(false)
    }
  }

  const closeAll = () => {
    setCartOpen(false)
    setTimeout(() => { if (step === 'done') setStep('bag') }, 300)
  }

  const orderSummaryWA = placedOrder
    ? [
        `Hi Meera Enterprise! Order *${placedOrder.order_number}* (${String(placedOrder.order_type || 'retail').toUpperCase()})`,
        `Name: ${placedOrder.customer_name}`,
        `Destination: ${placedOrder.customer_city ? `${placedOrder.customer_city}, ` : ''}${placedOrder.customer_country}`,
        '',
        '*Items:*',
        ...(placedOrder.items || []).map(
          (it, i) => `${i + 1}. ${it.name} (${it.size}${it.color ? ` · ${it.color}` : ''}) × ${it.qty} = ${formatPrice(it.price * it.qty)}`
        ),
        '',
        ...(Number(placedOrder.discount_amount) > 0 ? [`Discount (${placedOrder.coupon_code}): -${formatPrice(placedOrder.discount_amount)}`] : []),
        `Shipping: ${Number(placedOrder.shipping_amount) === 0 ? 'FREE' : formatPrice(placedOrder.shipping_amount)}`,
        ...(Number(placedOrder.tax_amount) > 0 ? [`GST: ${formatPrice(placedOrder.tax_amount)}`] : []),
        `*Total: ${formatPrice(placedOrder.total_amount)}*`,
      ].join('\n')
    : ''

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeAll}
          className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-sm flex justify-end"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-[100dvh] bg-white border-l border-[#E2E4DC] flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-[#ECEEE7] flex items-center justify-between shrink-0">
              <div>
                <h2 className="font-serif text-2xl text-bone-100">
                  {step === 'bag' ? 'Your Bag' : step === 'checkout' ? 'Checkout & Dispatch' : 'Order Placed'}
                </h2>
                <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-olive-300">
                  {buyerMode === 'wholesale' ? 'Wholesale Export Rates' : 'Retail Order'}
                </p>
              </div>
              <button
                type="button"
                onClick={closeAll}
                className="h-10 w-10 text-bone-400 hover:text-bone-100 rounded-full hover:bg-obsidian-900 flex items-center justify-center"
                aria-label="Close bag"
              >
                <X size={20} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5">
              {step === 'done' && placedOrder ? (
                <div className="py-8 text-center space-y-5">
                  <div className="h-16 w-16 rounded-full bg-olive-100 border border-olive-400/35 text-olive-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 size={34} />
                  </div>
                  <div>
                    <p className="font-mono text-xs text-olive-300 uppercase tracking-[0.22em]">{placedOrder.order_number}</p>
                    <h3 className="font-serif text-3xl text-bone-100 mt-1">Thank you, {placedOrder.customer_name}</h3>
                    <p className="text-sm text-bone-400 mt-2">
                      Your order details are ready below. Tap WhatsApp to confirm dispatch immediately.
                    </p>
                  </div>
                  <div className="bg-obsidian-900 border border-[#E5E7DF] rounded-xl p-4 text-left text-xs font-mono space-y-1.5 text-bone-200">
                    <div className="flex justify-between"><span>Items:</span><span>{(placedOrder.items || []).reduce((s, i) => s + Number(i.qty || 0), 0)} pcs</span></div>
                    <div className="flex justify-between"><span>Total:</span><span className="font-bold text-olive-400">{formatPrice(placedOrder.total_amount)}</span></div>
                    <div className="flex justify-between"><span>Destination:</span><span>{placedOrder.customer_city ? `${placedOrder.customer_city}, ` : ''}{placedOrder.customer_country}</span></div>
                  </div>
                  <a
                    href={waLink(orderSummaryWA)}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 bg-wa text-white font-semibold uppercase tracking-[0.16em] text-[11px] py-3.5 rounded-lg"
                  >
                    Confirm Instantly on WhatsApp
                  </a>
                  <button type="button" onClick={closeAll} className="btn-olive-outline w-full rounded-lg">Continue Browsing</button>
                </div>
              ) : cart.length === 0 ? (
                <div className="py-20 text-center space-y-4">
                  <ShoppingBag size={40} className="mx-auto text-olive-300/60" />
                  <p className="font-serif text-2xl text-bone-100">Your bag is empty</p>
                  <p className="text-xs text-bone-400">Explore Pakistani suits, bridal lehengas &amp; designer sarees.</p>
                </div>
              ) : step === 'bag' ? (
                <div className="space-y-4">
                  {/* Free Shipping Bar */}
                  <div className="bg-obsidian-900 border border-[#E5E7DF] rounded-xl p-3.5">
                    <div className="flex items-center gap-2 text-[11px] text-bone-200 mb-2">
                      <Truck size={14} className="text-olive-400 shrink-0" />
                      {shipping === 0
                        ? <span>Unlocked <strong className="text-olive-400">Free Shipping</strong></span>
                        : <span>Add <strong className="text-olive-400 font-mono">{formatPrice(freeMin - afterDiscount)}</strong> for free domestic shipping</span>}
                    </div>
                    <div className="h-1.5 bg-[#E2E4DC] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${freeProgress}%` }}
                        className="h-full bg-olive-400"
                      />
                    </div>
                  </div>

                  {/* Items */}
                  {cart.map((item, idx) => (
                    <div key={`${item.product_id}-${item.size}-${item.color}-${idx}`} className="flex gap-3 p-3 rounded-xl bg-obsidian-900 border border-[#E6E8E0]">
                      <img src={item.image} alt={item.name} decoding="async" className="w-16 h-20 rounded-lg object-cover border border-[#E2E4DC] shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-[10px] font-mono uppercase tracking-wider text-olive-300">{item.brand}</div>
                        <div className="text-sm text-bone-100 leading-snug line-clamp-2">{item.name}</div>
                        <div className="text-[10px] text-bone-500 mt-0.5">{item.size}{item.color ? ` · ${item.color}` : ''}</div>
                        <div className="flex items-center justify-between mt-2.5">
                          <div className="inline-flex items-center border border-[#D4D6CC] bg-white rounded-md">
                            <button type="button" onClick={() => updateCartQty(idx, item.qty - 1)} className="px-2.5 py-1.5 text-bone-200 hover:text-olive-400" aria-label="Decrease quantity"><Minus size={12} /></button>
                            <span className="px-2 font-mono text-xs text-bone-100">{item.qty}</span>
                            <button type="button" onClick={() => updateCartQty(idx, item.qty + 1)} className="px-2.5 py-1.5 text-bone-200 hover:text-olive-400" aria-label="Increase quantity"><Plus size={12} /></button>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-olive-400">{formatPrice(item.price * item.qty)}</span>
                            <button type="button" onClick={() => removeFromCart(idx)} className="p-1.5 text-bone-500 hover:text-red-500 transition" aria-label="Remove item"><Trash2 size={14} /></button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Coupon Box */}
                  <div className="pt-2">
                    <label className="label-dark flex items-center gap-1.5"><Tag size={12} /> Promo / Export Code</label>
                    <div className="flex gap-2">
                      <input
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="Enter promo code"
                        className="input-dark font-mono uppercase text-xs"
                      />
                      <button type="button" onClick={handleApplyCoupon} className="px-4 rounded-lg border border-olive-400 text-olive-400 hover:bg-olive-400 hover:text-white text-xs font-semibold uppercase tracking-wider transition">
                        Apply
                      </button>
                    </div>
                    {appliedCoupon && (
                      <div className="mt-2 flex items-center justify-between text-[11px] font-mono text-olive-400 bg-olive-100 px-3 py-1.5 rounded-lg">
                        <span>{appliedCoupon.code} applied (-{formatPrice(appliedCoupon.discount)})</span>
                        <button type="button" onClick={() => { setAppliedCoupon(null); setCouponInput('') }} className="hover:text-red-600">✕</button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <form id="meera-checkout-form" noValidate onSubmit={handlePlaceOrder} className="space-y-3.5">
                  <div>
                    <label className="label-dark">Full Name *</label>
                    <input value={form.customer_name} onChange={e => { setForm({ ...form, customer_name: e.target.value }); setErrors({ ...errors, customer_name: '' }) }} className="input-dark" placeholder="Full name" />
                    {errors.customer_name && <p className="text-[11px] text-red-600 mt-1">{errors.customer_name}</p>}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="label-dark">WhatsApp / Phone *</label>
                      <input type="tel" value={form.customer_phone} onChange={e => { setForm({ ...form, customer_phone: e.target.value }); setErrors({ ...errors, customer_phone: '' }) }} className="input-dark font-mono text-xs" placeholder="+91 98..." />
                      {errors.customer_phone && <p className="text-[11px] text-red-600 mt-1">{errors.customer_phone}</p>}
                    </div>
                    <div>
                      <label className="label-dark">Email (Optional)</label>
                      <input type="email" value={form.customer_email} onChange={e => { setForm({ ...form, customer_email: e.target.value }); setErrors({ ...errors, customer_email: '' }) }} className="input-dark text-xs" placeholder="you@domain.com" />
                      {errors.customer_email && <p className="text-[11px] text-red-600 mt-1">{errors.customer_email}</p>}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label-dark">City</label>
                      <input value={form.customer_city} onChange={e => setForm({ ...form, customer_city: e.target.value })} className="input-dark" placeholder="City" />
                    </div>
                    <div>
                      <label className="label-dark">Country</label>
                      <select value={form.customer_country} onChange={e => setForm({ ...form, customer_country: e.target.value })} className="input-dark">
                        {['India', 'UAE', 'UK', 'USA', 'Canada', 'Australia', 'Saudi Arabia', 'Other'].map(c => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="label-dark">Delivery Address *</label>
                    <textarea rows={2} value={form.address} onChange={e => { setForm({ ...form, address: e.target.value }); setErrors({ ...errors, address: '' }) }} className="input-dark" placeholder="Full street address & postal code" />
                    {errors.address && <p className="text-[11px] text-red-600 mt-1">{errors.address}</p>}
                  </div>
                  <div>
                    <label className="label-dark">Payment Preference</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[['whatsapp', 'WhatsApp'], ['cod', 'COD'], ['bank_transfer', 'Wire / UPI']].map(([val, lbl]) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setForm({ ...form, payment_method: val })}
                          className={`py-2.5 rounded-lg text-[11px] font-semibold border transition ${
                            form.payment_method === val ? 'bg-olive-100 border-olive-400 text-olive-900' : 'bg-white border-[#DFE2D8] text-bone-400'
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="label-dark">Notes (Stitching / Cargo)</label>
                    <input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="input-dark text-xs" placeholder="Optional instructions…" />
                  </div>
                </form>
              )}
            </div>

            {/* Footer Totals */}
            {step !== 'done' && cart.length > 0 && (
              <div className="border-t border-[#E5E7DF] p-5 bg-obsidian-900 space-y-3 shrink-0">
                <div className="space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between text-bone-400"><span>Subtotal</span><span>{formatPrice(cartSubtotal)}</span></div>
                  {discount > 0 && <div className="flex justify-between text-olive-400"><span>Coupon ({appliedCoupon?.code})</span><span>-{formatPrice(discount)}</span></div>}
                  <div className="flex justify-between text-bone-400"><span>Shipping</span><span>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span></div>
                  {tax > 0 && <div className="flex justify-between text-bone-400"><span>GST ({settings.gst_percent}%)</span><span>{formatPrice(tax)}</span></div>}
                  <div className="flex justify-between text-bone-100 text-sm font-bold pt-2 border-t border-[#DFE2D8]">
                    <span>Estimated Total</span>
                    <span className="text-olive-400">{formatPrice(grandTotal)}</span>
                  </div>
                </div>
                {step === 'bag' ? (
                  <button type="button" onClick={() => setStep('checkout')} className="btn-olive w-full rounded-lg">
                    Proceed to Checkout <ArrowRight size={15} />
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setStep('bag')} className="btn-ghost-dark px-4 rounded-lg">Back</button>
                    <button disabled={submitting} type="submit" form="meera-checkout-form" className="btn-olive flex-1 rounded-lg disabled:opacity-60">
                      {submitting ? 'Confirming…' : 'Place Order'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
