import { useEffect, useState } from 'react'
import { Save, Cloud, Download, RotateCcw, Upload } from 'lucide-react'
import toast from 'react-hot-toast'
import { fetchSettings, saveSettings, uploadMedia, exportLocalJSON, resetLocalDemoData } from '../../lib/api'
import { useAuth } from '../../context/AuthContext'
import { useStore } from '../../context/StoreContext'

const DEFAULT_EDITORIAL = {
  image_url: '/images/prod-saree.jpg',
  badge_location: 'Chowk Bazar · Surat',
  badge_title: 'Direct Textile Hub Export',
  eyebrow: 'The Meera Enterprise Standard',
  title: 'Heritage Ethnic Wear,',
  highlight: 'Engineered for Global Trade.',
  description:
    'From single bridal ensembles to full container wholesale catalogs, Meera Enterprise connects international boutiques in the UAE, UK, USA, Canada, and across India directly with authentic Pakistani designer labels — backed by live video verification, custom stitching, and insured air dispatch.',
}

export default function SettingsAdmin() {
  const { mode } = useAuth()
  const { refreshSettings } = useStore()
  const [form, setForm] = useState(null)
  const [uploading, setUploading] = useState(false)

  useEffect(() => { fetchSettings().then(setForm) }, [])

  if (!form) return null

  const editorial = { ...DEFAULT_EDITORIAL, ...(form.rates?.editorial || {}) }
  const setEditorial = (patch) => {
    setForm((prev) => ({
      ...prev,
      rates: {
        ...(prev.rates || { INR: 1 }),
        editorial: { ...DEFAULT_EDITORIAL, ...(prev.rates?.editorial || {}), ...patch },
      },
    }))
  }

  const handleEditorialImg = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    try {
      const { url } = await uploadMedia(file, 'editorial')
      setEditorial({ image_url: url })
      toast.success('Photo ready — click Save All to publish')
    } catch (err) {
      toast.error(err.message || 'Image upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    await saveSettings(form)
    await refreshSettings()
    toast.success('Settings saved & propagated')
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-olive-300">Configuration</p>
          <h1 className="font-serif text-4xl font-light mt-1">Settings &amp; Cloudflare Edge</h1>
        </div>
        <button type="submit" className="btn-olive py-2.5 px-6 rounded-lg"><Save size={15} /> Save All</button>
      </div>

      {/* Edge Status Banner */}
      <div className="glass-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 border border-olive-400/30">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-olive-400/15 border border-olive-400/30 flex items-center justify-center text-olive-300">
            <Cloud size={20} />
          </div>
          <div>
            <div className="text-sm font-medium text-bone-100">
              Runtime: {mode === 'cloudflare' ? 'Cloudflare Pages Functions + D1 + R2' : 'Local Preview Storage (Ready for Cloudflare D1)'}
            </div>
            <div className="text-xs text-bone-400">
              {mode === 'cloudflare'
                ? 'All CRUD, orders, media uploads, and JWT sessions run live on Cloudflare edge.'
                : 'Follow CLOUDFLARE_DEPLOY.md to bind your D1 database & R2 bucket in minutes.'}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={exportLocalJSON} className="btn-olive-outline py-2 px-3 rounded-lg">
            <Download size={13} /> Backup JSON
          </button>
          <button
            type="button"
            onClick={() => { if (confirm('Reset local demo database?')) { resetLocalDemoData(); toast.success('Demo DB reset') } }}
            className="btn-ghost-dark py-2 px-3 rounded-lg"
          >
            <RotateCcw size={13} /> Reset
          </button>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6 space-y-4">
        <h3 className="font-medium text-bone-100">Brand Identity &amp; Surat Flagship</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className="label-dark">Store Name</label><input value={form.store_name || ''} onChange={e => setForm({ ...form, store_name: e.target.value })} className="input-dark" /></div>
          <div><label className="label-dark">Tagline</label><input value={form.tagline || ''} onChange={e => setForm({ ...form, tagline: e.target.value })} className="input-dark" /></div>
          <div><label className="label-dark">Primary WhatsApp (with country code)</label><input value={form.whatsapp || ''} onChange={e => setForm({ ...form, whatsapp: e.target.value })} className="input-dark font-mono text-xs" /></div>
          <div><label className="label-dark">Secondary Phone</label><input value={form.secondary_phone || ''} onChange={e => setForm({ ...form, secondary_phone: e.target.value })} className="input-dark font-mono text-xs" /></div>
          <div><label className="label-dark">Email</label><input value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })} className="input-dark text-xs" /></div>
          <div><label className="label-dark">Working Hours</label><input value={form.working_hours || ''} onChange={e => setForm({ ...form, working_hours: e.target.value })} className="input-dark text-xs" /></div>
          <div className="sm:col-span-2"><label className="label-dark">Surat Address</label><textarea rows={2} value={form.address || ''} onChange={e => setForm({ ...form, address: e.target.value })} className="input-dark text-xs" /></div>
          <div className="sm:col-span-2"><label className="label-dark">Announcement Marquee Banner</label><input value={form.announcement || ''} onChange={e => setForm({ ...form, announcement: e.target.value })} className="input-dark text-xs" /></div>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-medium text-bone-100">Homepage Editorial Section (Image &amp; Text)</h3>
            <p className="text-xs text-bone-400 mt-0.5">Edit the “Meera Enterprise Standard” photo, headings, badge, and paragraph shown on the homepage.</p>
          </div>
          <label className="btn-olive-outline py-2 px-4 rounded-lg cursor-pointer text-xs">
            <Upload size={13} /> {uploading ? 'Optimizing…' : 'Upload Photo'}
            <input type="file" accept="image/*" onChange={handleEditorialImg} className="hidden" />
          </label>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          <div className="md:col-span-4 aspect-[3/4] rounded-xl overflow-hidden border border-[#DFE2D8] bg-obsidian-900">
            <img src={editorial.image_url || '/images/prod-saree.jpg'} alt="Editorial preview" className="w-full h-full object-cover object-top" />
          </div>
          <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label-dark">Image URL (or click Upload Photo above)</label>
              <input value={editorial.image_url || ''} onChange={e => setEditorial({ image_url: e.target.value })} className="input-dark font-mono text-xs" />
            </div>
            <div>
              <label className="label-dark">Badge Location</label>
              <input value={editorial.badge_location || ''} onChange={e => setEditorial({ badge_location: e.target.value })} className="input-dark text-xs" />
            </div>
            <div>
              <label className="label-dark">Badge Title</label>
              <input value={editorial.badge_title || ''} onChange={e => setEditorial({ badge_title: e.target.value })} className="input-dark text-xs" />
            </div>
            <div className="sm:col-span-2">
              <label className="label-dark">Eyebrow Label</label>
              <input value={editorial.eyebrow || ''} onChange={e => setEditorial({ eyebrow: e.target.value })} className="input-dark text-xs" />
            </div>
            <div>
              <label className="label-dark">Main Heading (Line 1)</label>
              <input value={editorial.title || ''} onChange={e => setEditorial({ title: e.target.value })} className="input-dark text-xs" />
            </div>
            <div>
              <label className="label-dark">Italic Highlight (Line 2)</label>
              <input value={editorial.highlight || ''} onChange={e => setEditorial({ highlight: e.target.value })} className="input-dark text-xs" />
            </div>
            <div className="sm:col-span-2">
              <label className="label-dark">Description Paragraph</label>
              <textarea rows={4} value={editorial.description || ''} onChange={e => setEditorial({ description: e.target.value })} className="input-dark text-xs" />
            </div>
          </div>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6 space-y-4">
        <h3 className="font-medium text-bone-100">Tax, Shipping &amp; Export FX Rates (Base: INR = 1)</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div><label className="label-dark">GST % (India)</label><input type="number" step="0.5" value={form.gst_percent || 0} onChange={e => setForm({ ...form, gst_percent: Number(e.target.value) })} className="input-dark font-mono" /></div>
          <div><label className="label-dark">Free Shipping Min (₹)</label><input type="number" value={form.free_shipping_min || 0} onChange={e => setForm({ ...form, free_shipping_min: Number(e.target.value) })} className="input-dark font-mono" /></div>
          <div><label className="label-dark">Flat Domestic Ship (₹)</label><input type="number" value={form.shipping_flat || 0} onChange={e => setForm({ ...form, shipping_flat: Number(e.target.value) })} className="input-dark font-mono" /></div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {['USD', 'GBP', 'AED'].map((cur) => (
            <div key={cur}>
              <label className="label-dark">1 INR → {cur}</label>
              <input
                type="number"
                step="0.0001"
                value={form.rates?.[cur] || ''}
                onChange={e => setForm({ ...form, rates: { ...(form.rates || { INR: 1 }), [cur]: Number(e.target.value) } })}
                className="input-dark font-mono text-xs"
              />
            </div>
          ))}
        </div>
      </div>
    </form>
  )
}
