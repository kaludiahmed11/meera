import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, Trash2, Plus, Minus, Tag, ArrowRight, CheckCircle2, Truck, ShoppingBag } from 'lucide-react'
import toast from 'react-hot-toast'
import { useStore } from '../../context/StoreContext'
import { validateCoupon, submitOrder } from '../../lib/api'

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
  const [form, setForm] = useState({
    customer_name: '', customer_phone: '', customer_email: '',
    customer_city: '', customer_country: 'India', address: '',
    payment_method: 'whatsapp', notes: '',
  })

  const discount = appliedCoupon?.discount || 0
  const afterDiscount = Math.max(0, cartSubtotal - discount)
  const freeMin = Number(settings?.free_shipping_min || 4999)
  const shipping = afterDiscount === 0 || afterDiscount >= freeMin ? 0 : Number(settings?.shipping_flat || 150)
  const tax = form.customer_country === 'India' ? Math.round((afterDiscount * Number(settings?.gst_percent || 0)) / 100) : 0
  const grandTotal = afterDiscount + shipping + tax
  const freeProgress = Math.min(100, Math.round((afterDiscount / freeMin) * 100))

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return
    try {
      const res = await validateCoupon(couponInput, cartSubtotal, buyerMode)
      setAppliedCoupon(res)
      toast.success(`Applied ${res.code} (-${formatPrice(res.discount)})`)
    } catch (err) {
      toast.error(err.message)
      setAppliedCoupon(null)
    }
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault()
    if (!form.customer_name || !form.customer_phone) {
      toast.error('Please enter name and WhatsApp / phone number')
      return
    }
    setSubmitting(true)
    try {
      const payload = {
        ...form,
        order_type: buyerMode,
        currency,
        subtotal: cartSubtotal,
        discount_amount: discount,
        coupon_code: appliedCoupon?.code || '',
        shipping_amount: shipping,
        tax_amount: tax,
        total_amount: grandTotal,
        items: cart.map(i => ({
          product_id: i.product_id, name: i.name, qty: i.qty, price: i.price, size: i.size, color: i.color,
        })),
      }
      const order = await submitOrder(payload)
      setPlacedOrder(order)
      clearCart()
      setAppliedCoupon(null)
      setCouponInput('')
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
    ? `Hi Meera Enterprise! My order *${placedOrder.order_number}* (${buyerMode.toUpperCase()}) is placed.\nName: ${placedOrder.customer_name}\nTotal: ${formatPrice(placedOrder.total_amount)}\nCountry: ${placedOrder.customer_country}\nPlease confirm dispatch details.`
    : ''

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeAll}
          className="fixed inset-0 z-[110] bg-black/75 backdrop-blur-sm flex justify-end"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-obsidian-950 border-l border-olive-500/25 flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-olive-500/15 flex items-center justify-between">
              <div>
                <h2 className="font-serif text-2xl text-bone-100">
                  {step === 'bag' ? 'Your Bag' : step === 'checkout' ? 'Checkout & Dispatch' : 'Order Placed'}
                </h2>
                <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-olive-300">
                  {buyerMode === 'wholesale' ? 'Wholesale Export Rates' : 'Retail Couture Order'}
                </p>
              </div>
              <button onClick={closeAll} className="p-2 text-bone-400 hover:text-bone-100 rounded-full hover:bg-olive-500/10">
                <X size={20} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {step === 'done' && placedOrder ? (
                <div className="py-10 text-center space-y-5">
                  <div className="h-16 w-16 rounded-full bg-olive-400/15 border border-olive-400/40 text-olive-300 flex items-center justify-center mx-auto">
                    <CheckCircle2 size={34} />
                  </div>
                  <div>
                    <p className="font-mono text-xs text-olive-300 uppercase tracking-[0.25em]">{placedOrder.order_number}</p>
                    <h3 className="font-serif text-3xl text-bone-100 mt-1">Thank you, {placedOrder.customer_name}</h3>
                    <p className="text-sm text-bone-400 mt-2">
                      Your order has been logged directly into our Surat dispatch console.
                    </p>
                  </div>
                  <div className="glass-card rounded-xl p-4 text-left text-xs font-mono space-y-1.5 text-bone-300">
                    <div className="flex justify-between"><span>Total:</span><span className="text-olive-200">{formatPrice(placedOrder.total_amount)}</span></div>
                    <div className="flex justify-between"><span>Destination:</span><span>{placedOrder.customer_city}, {placedOrder.customer_country}</span></div>
                    <div className="flex justify-between"><span>Payment:</span><span className="uppercase">{placedOrder.payment_method}</span></div>
                  </div>
                  <a
                    href={waLink(orderSummaryWA)}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 bg-wa text-white font-semibold uppercase tracking-[0.18em] text-[11px] py-3.5 rounded-lg"
                  >
                    Confirm Instantly on WhatsApp
                  </a>
                  <button onClick={closeAll} className="btn-olive-outline w-full rounded-lg">Continue Browsing</button>
                </div>
              ) : cart.length === 0 ? (
                <div className="py-20 text-center space-y-4">
                  <ShoppingBag size={40} className="mx-auto text-olive-600" />
                  <p className="font-serif text-2xl text-bone-200">Your bag is empty</p>
                  <p className="text-xs text-bone-400">Explore authentic Pakistani suits, bridal lehengas &amp; designer sarees.</p>
                </div>
              ) : step === 'bag' ? (
                <div className="space-y-4">
                  {/* Free Shipping Bar */}
                  <div className="glass-card rounded-xl p-3.5">
                    <div className="flex items-center gap-2 text-[11px] text-bone-200 mb-2">
                      <Truck size={14} className="text-olive-300" />
                      {shipping === 0
                        ? <span>Unlocked <strong className="text-olive-300">Free Shipping</strong></span>
                        : <span>Add <strong className="text-olive-300 font-mono">{formatPrice(freeMin - afterDiscount)}</strong> for free domestic shipping</span>}
                    </div>
                    <div className="h-1 bg-obsidian-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${freeProgress}%` }}
                        className="h-full bg-olive-400"
                      />
                    </div>
                  </div>

                  {/* Items */}
                  {cart.map((item, idx) => (
                    <div key={`${item.product_id}-${item.size}-${idx}`} className="flex gap-3.5 p-3 rounded-xl bg-obsidian-900/70 border border-olive-500/15">
                      <img src={item.image} alt={item.name} className="w-16 h-20 rounded-lg object-cover border border-olive-500/20 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="text-[10px] font-mono uppercase tracking-wider text-olive-300">{item.brand}</div>
                        <div className="text-sm text-bone-100 leading-snug line-clamp-2">{item.name}</div>
                        <div className="text-[10px] text-bone-500 mt-0.5">{item.size}{item.color ? ` · ${item.color}` : ''}</div>
                        <div className="flex items-center justify-between mt-2.5">
                          <div className="inline-flex items-center border border-olive-500/25 rounded-md">
                            <button onClick={() => updateCartQty(idx, item.qty - 1)} className="px-2 py-1 text-bone-300 hover:text-olive-300"><Minus size={12} /></button>
                            <span className="px-2 font-mono text-xs text-bone-100">{item.qty}</span>
                            <button onClick={() => updateCartQty(idx, item.qty + 1)} className="px-2 py-1 text-bone-300 hover:text-olive-300"><Plus size={12} /></button>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-olive-200">{formatPrice(item.price * item.qty)}</span>
                            <button onClick={() => removeFromCart(idx)} className="text-bone-500 hover:text-red-400 transition"><Trash2 size={14} /></button>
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
                        placeholder="MEERA10 / EXPORT15 / FIRST500"
                        className="input-dark font-mono uppercase text-xs"
                      />
                      <button type="button" onClick={handleApplyCoupon} className="px-4 rounded-lg border border-olive-400/40 text-olive-200 hover:bg-olive-400 hover:text-white text-xs font-semibold uppercase tracking-wider transition">
                        Apply
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form id="meera-checkout-form" onSubmit={handlePlaceOrder} className="space-y-3.5">
                  <div>
                    <label className="label-dark">Full Name *</label>
                    <input required value={form.customer_name} onChange={e => setForm({ ...form, customer_name: e.target.value })} className="input-dark" placeholder="e.g. Ayesha Shaikh" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label-dark">WhatsApp / Phone *</label>
                      <input required value={form.customer_phone} onChange={e => setForm({ ...form, customer_phone: e.target.value })} className="input-dark font-mono text-xs" placeholder="+91 98..." />
                    </div>
                    <div>
                      <label className="label-dark">Email</label>
                      <input type="email" value={form.customer_email} onChange={e => setForm({ ...form, customer_email: e.target.value })} className="input-dark text-xs" placeholder="you@domain.com" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label-dark">City</label>
                      <input value={form.customer_city} onChange={e => setForm({ ...form, customer_city: e.target.value })} className="input-dark" placeholder="Surat / Dubai / London" />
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
                    <label className="label-dark">Delivery Address</label>
                    <textarea rows={2} value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} className="input-dark" placeholder="Full street address & postal code" />
                  </div>
                  <div>
                    <label className="label-dark">Payment Preference</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[['whatsapp', 'WhatsApp'], ['cod', 'COD'], ['bank_transfer', 'Wire / UPI']].map(([val, lbl]) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setForm({ ...form, payment_method: val })}
                          className={`py-2 rounded-lg text-[11px] font-medium border transition ${
                            form.payment_method === val ? 'bg-olive-400/20 border-olive-300 text-olive-200' : 'bg-obsidian-900 border-olive-500/20 text-bone-400'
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
              <div className="border-t border-olive-500/20 p-6 bg-obsidian-900/60 space-y-3">
                <div className="space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between text-bone-400"><span>Subtotal</span><span>{formatPrice(cartSubtotal)}</span></div>
                  {discount > 0 && <div className="flex justify-between text-olive-300"><span>Coupon ({appliedCoupon?.code})</span><span>-{formatPrice(discount)}</span></div>}
                  <div className="flex justify-between text-bone-400"><span>Shipping</span><span>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span></div>
                  {tax > 0 && <div className="flex justify-between text-bone-400"><span>GST ({settings.gst_percent}%)</span><span>{formatPrice(tax)}</span></div>}
                  <div className="flex justify-between text-bone-100 text-sm font-semibold pt-2 border-t border-olive-500/15">
                    <span>Estimated Total</span>
                    <span className="text-olive-200">{formatPrice(grandTotal)}</span>
                  </div>
                </div>
                {step === 'bag' ? (
                  <button onClick={() => setStep('checkout')} className="btn-olive w-full rounded-lg">
                    Proceed to Checkout <ArrowRight size={15} />
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button onClick={() => setStep('bag')} className="btn-ghost-dark px-4 rounded-lg">Back</button>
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
