import { useEffect, useState } from 'react'
import { Plus, Trash2, Upload, Save } from 'lucide-react'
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
  image_url: '/images/hero-1.jpg',
  overlay_opacity: 0.6,
  active: true,
  sort_order: 4,
}

export default function HeroAdmin() {
  const [slides, setSlides] = useState([])
  const [editing, setEditing] = useState(null)

  const load = () => fetchHeroSlides(true).then(setSlides)
  useEffect(() => { load() }, [])

  const save = async (e) => {
    e.preventDefault()
    await upsertHeroSlide(editing)
    toast.success('Hero slide saved')
    setEditing(null)
    load()
  }

  const handleImg = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const { url } = await uploadMedia(file, 'hero')
    setEditing({ ...editing, image_url: url })
    toast.success('Banner image updated')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-olive-300">Motion Showcase CMS</p>
          <h1 className="font-serif text-4xl font-light mt-1">Hero Banner Slides</h1>
          <p className="text-xs text-bone-400 mt-1">Wrap words in <code className="font-mono text-olive-300">*asterisks*</code> for olive-italic couture typography.</p>
        </div>
        <button onClick={() => setEditing({ ...NEW_SLIDE, sort_order: slides.length + 1 })} className="btn-olive py-2.5 px-5 rounded-lg">
          <Plus size={14} /> New Slide
        </button>
      </div>

      {editing && (
        <form onSubmit={save} className="glass-card rounded-2xl p-6 space-y-5 border border-olive-400/35">
          {/* Live Preview */}
          <div className="relative h-56 rounded-xl overflow-hidden border border-olive-500/20">
            <img src={editing.image_url || '/images/hero-1.jpg'} alt="" className="w-full h-full object-cover object-top" />
            <div className="absolute inset-0" style={{ background: `linear-gradient(105deg, rgba(5,6,5,0.92), rgba(5,6,5,${editing.overlay_opacity || 0.6}) 60%, transparent)` }} />
            <div className="absolute inset-0 p-6 flex flex-col justify-center max-w-md">
              <div className="text-[9px] font-mono uppercase tracking-[0.3em] text-olive-300">{editing.eyebrow}</div>
              <div className="font-serif text-3xl text-bone-100 leading-tight mt-1"><FormattedTitle text={editing.title} /></div>
              <div className="text-xs text-bone-300/80 mt-2 line-clamp-2">{editing.description}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div><label className="label-dark">Eyebrow Label</label><input value={editing.eyebrow} onChange={e => setEditing({ ...editing, eyebrow: e.target.value })} className="input-dark text-xs" /></div>
            <div><label className="label-dark">Headline (*italic* supported)</label><input required value={editing.title} onChange={e => setEditing({ ...editing, title: e.target.value })} className="input-dark text-xs" /></div>
            <div className="sm:col-span-2"><label className="label-dark">Description</label><textarea rows={2} value={editing.description} onChange={e => setEditing({ ...editing, description: e.target.value })} className="input-dark text-xs" /></div>
            <div><label className="label-dark">Primary CTA Text</label><input value={editing.btn_text} onChange={e => setEditing({ ...editing, btn_text: e.target.value })} className="input-dark text-xs" /></div>
            <div><label className="label-dark">CTA Link</label><input value={editing.btn_link} onChange={e => setEditing({ ...editing, btn_link: e.target.value })} className="input-dark font-mono text-xs" /></div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="btn-olive-outline py-2 px-4 rounded-lg cursor-pointer">
              <Upload size={14} /> Upload Banner Image
              <input type="file" accept="image/*" onChange={handleImg} className="hidden" />
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditing(null)} className="btn-ghost-dark py-2 px-4 rounded-lg">Cancel</button>
              <button type="submit" className="btn-olive py-2 px-5 rounded-lg"><Save size={14} /> Save Slide</button>
            </div>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {slides.map((s) => (
          <div key={s.id} className="glass-card rounded-2xl overflow-hidden">
            <div className="h-40 relative">
              <img src={s.image_url} alt="" className="w-full h-full object-cover object-top" />
              <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-obsidian-950/85 text-[10px] font-mono text-olive-200 border border-olive-400/30">
                #{s.sort_order} · {s.active ? 'LIVE' : 'HIDDEN'}
              </span>
            </div>
            <div className="p-4 space-y-2">
              <div className="text-[10px] font-mono uppercase text-olive-300">{s.eyebrow}</div>
              <div className="font-serif text-xl text-bone-100 leading-tight"><FormattedTitle text={s.title} /></div>
              <div className="flex gap-2 pt-3 border-t border-olive-500/10">
                <button onClick={() => setEditing(s)} className="btn-olive-outline flex-1 py-1.5 rounded-lg">Edit</button>
                <button onClick={async () => { await removeHeroSlide(s.id); toast.success('Deleted'); load() }} className="p-2 rounded-lg border border-red-500/25 text-red-400 hover:bg-red-500/10">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
