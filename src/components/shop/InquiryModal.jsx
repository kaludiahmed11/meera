import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, Globe2, Send, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { useStore } from '../../context/StoreContext'
import { submitInquiry } from '../../lib/api'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function InquiryModal() {
  const { inquiryOpen, setInquiryOpen, inquiryProduct, waLink } = useStore()
  const [done, setDone] = useState(false)
  const [sending, setSending] = useState(false)
  const [errors, setErrors] = useState({})
  const [form, setForm] = useState({
    company_name: '', contact_name: '', phone: '', email: '',
    country: 'UAE', product_name: '', quantity: 50, budget: '', message: '',
  })

  useEffect(() => {
    if (inquiryOpen) {
      setDone(false)
      setErrors({})
      setForm((f) => ({ ...f, product_name: inquiryProduct || '' }))
    }
  }, [inquiryOpen, inquiryProduct])

  const validate = () => {
    const next = {}
    if (form.contact_name.trim().length < 2) next.contact_name = 'Enter your name'
    const digits = form.phone.replace(/\D/g, '')
    if (digits.length < 7 || digits.length > 15) next.phone = 'Enter a valid WhatsApp / phone number'
    if (form.email.trim() && !EMAIL_RE.test(form.email.trim())) next.email = 'Enter a valid email'
    if (!Number.isFinite(Number(form.quantity)) || Number(form.quantity) < 1) next.quantity = 'Enter at least 1 pc'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) {
      toast.error('Please check the highlighted fields')
      return
    }
    setSending(true)
    try {
      await submitInquiry({
        ...form,
        contact_name: form.contact_name.trim(),
        company_name: form.company_name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        country: form.country.trim(),
        product_name: form.product_name.trim(),
        quantity: Number(form.quantity),
        message: form.message.trim(),
      })
      setDone(true)
      toast.success('Export quote request logged!')
    } catch (err) {
      toast.error(err.message || 'Could not submit inquiry')
    } finally {
      setSending(false)
    }
  }

  return (
    <AnimatePresence>
      {inquiryOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setInquiryOpen(false)}
          className="fixed inset-0 z-[125] bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white border border-[#E2E4DC] rounded-2xl p-6 sm:p-8 relative shadow-2xl max-h-[90dvh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => setInquiryOpen(false)}
              className="absolute top-3.5 right-3.5 h-10 w-10 rounded-full flex items-center justify-center text-bone-400 hover:text-bone-100 hover:bg-obsidian-900"
              aria-label="Close modal"
            >
              <X size={20} />
            </button>

            {done ? (
              <div className="py-8 text-center space-y-4">
                <CheckCircle2 size={44} className="mx-auto text-olive-400" />
                <h3 className="font-serif text-3xl text-bone-100">Export Request Received</h3>
                <p className="text-sm text-bone-400">
                  Our Surat wholesale desk has logged your inquiry. Fast-track directly on WhatsApp below.
                </p>
                <a
                  href={waLink(`Hi Meera Enterprise! B2B export inquiry:\nName: ${form.contact_name}\nCompany: ${form.company_name || 'N/A'}\nProduct: ${form.product_name || 'Catalogue'}\nQty: ${form.quantity} pcs\nCountry: ${form.country}`)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center w-full py-3.5 rounded-lg bg-wa text-white font-semibold uppercase tracking-[0.16em] text-[11px]"
                >
                  Fast-Track on WhatsApp
                </a>
                <button type="button" onClick={() => setInquiryOpen(false)} className="btn-ghost-dark w-full rounded-lg">Close</button>
              </div>
            ) : (
              <>
                <div className="eyebrow mb-2"><Globe2 size={13} /> B2B / Global Export Desk</div>
                <h2 className="font-serif text-3xl text-bone-100">Request Wholesale Quote</h2>
                <p className="text-xs text-bone-400 mt-1 mb-5">Direct catalog pricing for boutiques, resellers &amp; international importers.</p>
                <form noValidate onSubmit={handleSubmit} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="label-dark">Your Name *</label>
                      <input value={form.contact_name} onChange={e => { setForm({ ...form, contact_name: e.target.value }); setErrors({ ...errors, contact_name: '' }) }} className="input-dark" />
                      {errors.contact_name && <p className="text-[11px] text-red-600 mt-1">{errors.contact_name}</p>}
                    </div>
                    <div>
                      <label className="label-dark">Company / Boutique</label>
                      <input value={form.company_name} onChange={e => setForm({ ...form, company_name: e.target.value })} className="input-dark" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="label-dark">WhatsApp / Phone *</label>
                      <input type="tel" value={form.phone} onChange={e => { setForm({ ...form, phone: e.target.value }); setErrors({ ...errors, phone: '' }) }} className="input-dark font-mono text-xs" placeholder="+971 / +44 / +91" />
                      {errors.phone && <p className="text-[11px] text-red-600 mt-1">{errors.phone}</p>}
                    </div>
                    <div>
                      <label className="label-dark">Destination Country</label>
                      <input value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} className="input-dark" />
                    </div>
                  </div>
                  <div>
                    <label className="label-dark">Catalog / Product Interest</label>
                    <input value={form.product_name} onChange={e => setForm({ ...form, product_name: e.target.value })} className="input-dark" placeholder="e.g. Adan Libas, Ramsha Lawn, Bridal" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label-dark">Est. Quantity (pcs)</label>
                      <input type="number" min={1} value={form.quantity} onChange={e => { setForm({ ...form, quantity: e.target.value }); setErrors({ ...errors, quantity: '' }) }} className="input-dark font-mono" />
                      {errors.quantity && <p className="text-[11px] text-red-600 mt-1">{errors.quantity}</p>}
                    </div>
                    <div>
                      <label className="label-dark">Target Budget</label>
                      <input value={form.budget} onChange={e => setForm({ ...form, budget: e.target.value })} className="input-dark" placeholder="Optional" />
                    </div>
                  </div>
                  <div>
                    <label className="label-dark">Email (Optional)</label>
                    <input type="email" value={form.email} onChange={e => { setForm({ ...form, email: e.target.value }); setErrors({ ...errors, email: '' }) }} className="input-dark text-xs" placeholder="you@company.com" />
                    {errors.email && <p className="text-[11px] text-red-600 mt-1">{errors.email}</p>}
                  </div>
                  <div>
                    <label className="label-dark">Requirements</label>
                    <textarea rows={2} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} className="input-dark" placeholder="Stitching preferences, shipping timeline, etc." />
                  </div>
                  <button disabled={sending} type="submit" className="btn-olive w-full rounded-lg mt-2 disabled:opacity-60">
                    <Send size={14} /> {sending ? 'Submitting…' : 'Send Export Inquiry'}
                  </button>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
