import { useEffect, useRef, useState } from 'react'
import { Plus, Trash2, Upload, Save, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import { fetchHeroSlides, upsertHeroSlide, removeHeroSlide, uploadMedia } from '../../lib/api'
import { FormattedTitle } from '../../components/MotionPrimitives'

const NEW_SLIDE = {
  eyebrow: 'New Season Edit',
  title: 'Luxury *Olive* Couture',
  description: 'Curated Pakistani designer wear direct from Surat.',
  btn_text: 'Explore Collection',
  btn_link: '/shop',
  secondary_text: 'Export Quote',
  image_url: '/images/hero-2.jpg',
  overlay_opacity: 0.56,
  active: true,
  sort_order: 4,
}

export default function HeroAdmin() {
  const [slides, setSlides] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const editorRef = useRef(null)

  const load = async () => {
    setLoading(true)
    setLoadError('')
    try {
      const data = await fetchHeroSlides(true)
      setSlides(Array.isArray(data) ? data : [])
    } catch (err) {
      setLoadError(err.message || 'Could not load hero banners')
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { load() }, [])

  const openEditor = (slide) => {
    setEditing({ ...NEW_SLIDE, ...slide })
    setTimeout(() => {
      editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)
  }

  const save = async (e) => {
    e.preventDefault()
    if (!editing?.title?.trim()) {
      toast.error('Please enter a slide headline')
      return
    }
    setSaving(true)
    try {
      await upsertHeroSlide({
        ...editing,
        title: editing.title.trim(),
        sort_order: Number(editing.sort_order || slides.length + 1),
        overlay_opacity: Number(editing.overlay_opacity ?? 0.56),
        active: Boolean(editing.active),
      })
      toast.success(editing.id ? 'Hero banner updated!' : 'New hero banner added!')
      setEditing(null)
      await load()
    } catch (err) {
      toast.error(err.message || 'Could not save banner')
    } finally {
      setSaving(false)
    }
  }

  const handleImg = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = '' // allow re-selecting same file
    if (!file) return
    setUploading(true)
    try {
      const { url } = await uploadMedia(file, 'hero')
      setEditing((prev) => ({ ...prev, image_url: url }))
      toast.success('Banner image optimized & ready — click Save Slide')
    } catch (err) {
      toast.error(err.message || 'Image upload failed')
    } finally {
      setUploading(false)
    }
  }

  const toggleActive = async (slide) => {
    try {
      await upsertHeroSlide({ ...slide, active: !slide.active })
      toast.success(slide.active ? 'Banner hidden from homepage' : 'Banner is now live')
      load()
    } catch (err) {
      toast.error(err.message || 'Could not update status')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-olive-300">Motion Showcase CMS</p>
          <h1 className="font-serif text-4xl font-light mt-1">Hero Banner Slides</h1>
          <p className="text-xs text-bone-400 mt-1">
            Recommended size: <strong className="text-bone-200">1920 × 1080 px</strong> (model on right side). Wrap words in <code className="font-mono text-olive-300">*asterisks*</code> for italic accents.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openEditor({ ...NEW_SLIDE, id: undefined, sort_order: slides.length + 1 })}
          className="btn-olive py-2.5 px-5 rounded-lg"
        >
          <Plus size={14} /> Add New Banner
        </button>
      </div>

      {editing && (
        <form
          ref={editorRef}
          onSubmit={save}
          className="glass-card rounded-2xl p-5 sm:p-6 space-y-5 border border-olive-400/40 scroll-mt-20"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-bone-100">
              {editing.id ? `Editing Banner #${editing.sort_order}` : 'Add New Hero Banner'}
            </h2>
            <label className="inline-flex items-center gap-2 text-xs font-mono text-bone-200 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.active)}
                onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                className="accent-olive-400 h-4 w-4"
              />
              {editing.active ? 'LIVE' : 'HIDDEN'}
            </label>
          </div>

          {/* Live Preview (always crisp white text over dark gradient) */}
          <div className="relative h-56 rounded-xl overflow-hidden border border-[#DFE2D8] bg-[#182414]">
            <img
              src={editing.image_url || '/images/hero-1.jpg'}
              alt="Banner preview"
              className="w-full h-full object-cover object-top"
            />
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(105deg, rgba(16,24,14,0.92), rgba(18,28,16,${editing.overlay_opacity ?? 0.56}) 55%, transparent)`,
              }}
            />
            <div className="absolute inset-0 p-6 flex flex-col justify-center max-w-md">
              <div className="text-[9px] font-mono uppercase tracking-[0.28em] text-[#CFE0C2]">{editing.eyebrow}</div>
              <div className="font-serif text-3xl text-white leading-tight mt-1">
                <FormattedTitle text={editing.title} />
              </div>
              <div className="text-xs text-white/80 mt-2 line-clamp-2">{editing.description}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <div>
              <label className="label-dark">Eyebrow Label</label>
              <input value={editing.eyebrow || ''} onChange={(e) => setEditing({ ...editing, eyebrow: e.target.value })} className="input-dark text-xs" />
            </div>
            <div className="sm:col-span-2 lg:col-span-2">
              <label className="label-dark">Headline (*italic* supported) *</label>
              <input required value={editing.title || ''} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="input-dark text-xs" />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="label-dark">Description</label>
              <textarea rows={2} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="input-dark text-xs" />
            </div>
            <div>
              <label className="label-dark">Primary Button Text</label>
              <input value={editing.btn_text || ''} onChange={(e) => setEditing({ ...editing, btn_text: e.target.value })} className="input-dark text-xs" />
            </div>
            <div>
              <label className="label-dark">Primary Button Link</label>
              <input value={editing.btn_link || ''} onChange={(e) => setEditing({ ...editing, btn_link: e.target.value })} className="input-dark font-mono text-xs" />
            </div>
            <div>
              <label className="label-dark">Secondary Button Text</label>
              <input value={editing.secondary_text || ''} onChange={(e) => setEditing({ ...editing, secondary_text: e.target.value })} className="input-dark text-xs" />
            </div>
            <div>
              <label className="label-dark">Slide Order</label>
              <input type="number" min={1} value={editing.sort_order} onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} className="input-dark font-mono text-xs" />
            </div>
            <div className="sm:col-span-2">
              <label className="label-dark">Overlay Darkness ({Math.round((editing.overlay_opacity ?? 0.56) * 100)}%)</label>
              <input
                type="range"
                min={0.2}
                max={0.85}
                step={0.02}
                value={editing.overlay_opacity ?? 0.56}
                onChange={(e) => setEditing({ ...editing, overlay_opacity: Number(e.target.value) })}
                className="w-full accent-olive-400 mt-2"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#ECEEE7]">
            <label className="btn-olive-outline py-2 px-4 rounded-lg cursor-pointer">
              <Upload size={14} /> {uploading ? 'Optimizing…' : 'Upload Banner Image'}
              <input type="file" accept="image/*" onChange={handleImg} className="hidden" />
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditing(null)} className="btn-ghost-dark py-2 px-4 rounded-lg">Cancel</button>
              <button type="submit" disabled={saving || uploading} className="btn-olive py-2 px-5 rounded-lg disabled:opacity-60">
                <Save size={14} /> {saving ? 'Saving…' : 'Save Slide'}
              </button>
            </div>
          </div>
        </form>
      )}

      {loadError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 flex items-center justify-between gap-3 text-sm text-red-700">
          <span>{loadError}</span>
          <button type="button" onClick={load} className="btn-olive-outline py-1.5 px-3 text-xs rounded-lg">
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((k) => (
            <div key={k} className="glass-card rounded-2xl overflow-hidden animate-pulse">
              <div className="h-44 bg-obsidian-900" />
              <div className="p-4 space-y-2.5">
                <div className="h-3 w-24 rounded bg-obsidian-900" />
                <div className="h-5 w-3/4 rounded bg-obsidian-900" />
                <div className="h-9 w-full rounded bg-obsidian-900 mt-3" />
              </div>
            </div>
          ))}
        </div>
      ) : slides.length === 0 ? (
        <div className="glass-card rounded-2xl p-10 text-center space-y-3">
          <p className="font-serif text-2xl text-bone-100">No hero banners found</p>
          <p className="text-xs text-bone-400">Click "Add New Banner" above or retry loading from Cloudflare D1.</p>
          <button type="button" onClick={load} className="btn-olive-outline py-2 px-4 rounded-lg text-xs">
            Reload Banners
          </button>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {slides.map((s) => (
          <div key={s.id} className="glass-card rounded-2xl overflow-hidden flex flex-col">
            <div className="h-44 relative bg-[#182414]">
              <img src={s.image_url || '/images/hero-1.jpg'} alt={s.title} className="w-full h-full object-cover object-top" />
              <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white/95 text-[#182414] text-[10px] font-mono font-semibold shadow-sm">
                #{s.sort_order} · {s.active ? 'LIVE' : 'HIDDEN'}
              </span>
            </div>
            <div className="p-4 space-y-2 flex-1 flex flex-col">
              <div className="text-[10px] font-mono uppercase text-olive-300">{s.eyebrow}</div>
              <div className="font-serif text-xl text-bone-100 leading-tight">
                {String(s.title || '').replace(/\*/g, '')}
              </div>
              <div className="flex gap-2 pt-3 mt-auto border-t border-[#ECEEE7]">
                <button type="button" onClick={() => openEditor(s)} className="btn-olive-outline flex-1 py-2 rounded-lg">
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => toggleActive(s)}
                  className="p-2 rounded-lg border border-[#DFE2D8] text-bone-300 hover:border-olive-400 hover:text-olive-400"
                  title={s.active ? 'Hide banner' : 'Show banner'}
                >
                  {s.active ? <Eye size={15} /> : <EyeOff size={15} />}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!confirm(`Delete banner "${String(s.title).replace(/\*/g, '')}"?`)) return
                    await removeHeroSlide(s.id)
                    toast.success('Banner deleted')
                    load()
                  }}
                  className="p-2 rounded-lg border border-red-200 text-red-500 hover:bg-red-50"
                  title="Delete banner"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      )}
    </div>
  )
}
