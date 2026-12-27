import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, Globe2, Send, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { useStore } from '../../context/StoreContext'
import { submitInquiry } from '../../lib/api'

export default function InquiryModal() {
  const { inquiryOpen, setInquiryOpen, inquiryProduct, waLink } = useStore()
  const [done, setDone] = useState(false)
  const [sending, setSending] = useState(false)
  const [form, setForm] = useState({
    company_name: '', contact_name: '', phone: '', email: '',
    country: 'UAE', product_name: '', quantity: 50, budget: '', message: '',
  })

  useEffect(() => {
    if (inquiryOpen) {
      setDone(false)
      setForm(f => ({ ...f, product_name: inquiryProduct || '' }))
    }
  }, [inquiryOpen, inquiryProduct])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSending(true)
    try {
      await submitInquiry(form)
      setDone(true)
      toast.success('Export quote request logged!')
    } catch (err) {
      toast.error(err.message)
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
          className="fixed inset-0 z-[125] bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg glass-dark rounded-2xl p-6 sm:p-8 relative shadow-2xl max-h-[92vh] overflow-y-auto"
          >
            <button
              onClick={() => setInquiryOpen(false)}
              className="absolute top-4 right-4 text-bone-400 hover:text-bone-100 p-1.5"
            >
              <X size={20} />
            </button>

            {done ? (
              <div className="py-8 text-center space-y-4">
                <CheckCircle2 size={44} className="mx-auto text-olive-300" />
                <h3 className="font-serif text-3xl text-bone-100">Export Request Received</h3>
                <p className="text-sm text-bone-400">
                  Our Surat wholesale desk has logged your inquiry and will share tiered FOB/CIF pricing within 4 business hours.
                </p>
                <a
                  href={waLink(`Hi Meera Enterprise! I just submitted a B2B export inquiry for ${form.quantity} pcs of ${form.product_name || 'your catalogue'} (${form.country}).`)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center w-full py-3.5 rounded-lg bg-wa text-white font-semibold uppercase tracking-[0.18em] text-[11px]"
                >
                  Fast-Track on WhatsApp
                </a>
                <button onClick={() => setInquiryOpen(false)} className="btn-ghost-dark w-full rounded-lg">Close</button>
              </div>
            ) : (
              <>
                <div className="eyebrow mb-2"><Globe2 size={13} /> B2B / Global Export Desk</div>
                <h2 className="font-serif text-3xl text-bone-100">Request Wholesale Quote</h2>
                <p className="text-xs text-bone-400 mt-1 mb-5">Direct factory &amp; catalog pricing for boutiques, resellers &amp; international importers.</p>
                <form onSubmit={handleSubmit} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="label-dark">Your Name *</label>
                      <input required value={form.contact_name} onChange={e => setForm({ ...form, contact_name: e.target.value })} className="input-dark" />
                    </div>
                    <div>
                      <label className="label-dark">Company / Boutique</label>
                      <input value={form.company_name} onChange={e => setForm({ ...form, company_name: e.target.value })} className="input-dark" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="label-dark">WhatsApp / Phone *</label>
                      <input required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="input-dark font-mono text-xs" placeholder="+971 / +44 / +91" />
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
                      <input type="number" min={1} value={form.quantity} onChange={e => setForm({ ...form, quantity: Number(e.target.value) })} className="input-dark font-mono" />
                    </div>
                    <div>
                      <label className="label-dark">Target Budget</label>
                      <input value={form.budget} onChange={e => setForm({ ...form, budget: e.target.value })} className="input-dark" placeholder="Optional" />
                    </div>
                  </div>
                  <div>
                    <label className="label-dark">Email &amp; Requirements</label>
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
