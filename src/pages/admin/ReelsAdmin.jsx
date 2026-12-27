import { useEffect, useState } from 'react'
import { Plus, Trash2, Upload, Save, Instagram } from 'lucide-react'
import toast from 'react-hot-toast'
import { fetchReels, upsertReel, removeReel, fetchProducts, uploadMedia } from '../../lib/api'

const EMPTY_REEL = {
  title: '',
  caption: '',
  instagram_url: 'https://www.instagram.com/reel/',
  video_url: '',
  poster_url: '/images/prod-chiffon.jpg',
  views: '18.5K',
  likes: '1.4K',
  tag: 'New Drop',
  product_id: '',
  active: true,
  sort_order: 1,
}

export default function ReelsAdmin() {
  const [reels, setReels] = useState([])
  const [products, setProducts] = useState([])
  const [editing, setEditing] = useState(null)

  const load = () => {
    fetchReels(true).then(setReels)
    fetchProducts({ all: true }).then(setProducts)
  }
  useEffect(() => { load() }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    if (!editing.title.trim()) return
    await upsertReel(editing)
    toast.success('Instagram Reel saved')
    setEditing(null)
    load()
  }

  const handlePoster = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const { url } = await uploadMedia(file, 'reels')
    setEditing({ ...editing, poster_url: url })
    toast.success('Cover image uploaded')
  }

  const handleVideo = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const { url } = await uploadMedia(file, 'reels')
    setEditing({ ...editing, video_url: url })
    toast.success('Reel video uploaded — auto-plays inside the website!')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-olive-300">Social Commerce</p>
          <h1 className="font-serif text-4xl font-light mt-1">Instagram Reels CMS</h1>
          <p className="text-xs text-bone-400 mt-1">Paste any Instagram Reel URL (<code className="font-mono text-olive-300">instagram.com/reel/CODE</code>) to play it live in the homepage slideshow.</p>
        </div>
        <button
          onClick={() => setEditing({ ...EMPTY_REEL, sort_order: reels.length + 1 })}
          className="btn-olive py-2.5 px-5 rounded-lg"
        >
          <Plus size={14} /> Add Reel
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="glass-card rounded-2xl p-6 space-y-4 border border-olive-400/35">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="aspect-[9/16] max-h-72 rounded-xl overflow-hidden border border-obsidian-700 bg-obsidian-900 mx-auto md:mx-0">
              <img src={editing.poster_url || '/images/prod-chiffon.jpg'} alt="" className="w-full h-full object-cover" />
            </div>
            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
              <div><label className="label-dark">Reel Title *</label><input required value={editing.title} onChange={e => setEditing({ ...editing, title: e.target.value })} className="input-dark text-xs" placeholder="e.g. Janira Chiffon Drape" /></div>
              <div><label className="label-dark">Badge Tag</label><input value={editing.tag} onChange={e => setEditing({ ...editing, tag: e.target.value })} className="input-dark text-xs" placeholder="Trending / Bridal / New" /></div>
              <div className="sm:col-span-2"><label className="label-dark">Instagram Reel URL *</label><input required value={editing.instagram_url} onChange={e => setEditing({ ...editing, instagram_url: e.target.value })} className="input-dark font-mono text-xs" placeholder="https://www.instagram.com/reel/ABC123/" /></div>
              <div className="sm:col-span-2"><label className="label-dark">Caption</label><input value={editing.caption} onChange={e => setEditing({ ...editing, caption: e.target.value })} className="input-dark text-xs" /></div>
              <div><label className="label-dark">Direct MP4 URL (Optional)</label><input value={editing.video_url || ''} onChange={e => setEditing({ ...editing, video_url: e.target.value })} className="input-dark font-mono text-xs" placeholder="https://..." /></div>
              <div>
                <label className="label-dark">Linked Product</label>
                <select value={editing.product_id || ''} onChange={e => setEditing({ ...editing, product_id: e.target.value })} className="input-dark text-xs">
                  <option value="">None</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.sku} — {p.name}</option>)}
                </select>
              </div>
              <div><label className="label-dark">Views</label><input value={editing.views} onChange={e => setEditing({ ...editing, views: e.target.value })} className="input-dark font-mono text-xs" /></div>
              <div><label className="label-dark">Likes</label><input value={editing.likes} onChange={e => setEditing({ ...editing, likes: e.target.value })} className="input-dark font-mono text-xs" /></div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-obsidian-800">
            <div className="flex flex-wrap gap-2">
              <label className="btn-olive-outline py-2 px-4 rounded-lg cursor-pointer">
                <Upload size={14} /> Upload Cover Image
                <input type="file" accept="image/*" onChange={handlePoster} className="hidden" />
              </label>
              <label className="btn-olive-outline py-2 px-4 rounded-lg cursor-pointer">
                <Upload size={14} /> Upload MP4 Reel Video
                <input type="file" accept="video/mp4,video/webm" onChange={handleVideo} className="hidden" />
              </label>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setEditing(null)} className="btn-ghost-dark py-2 px-4 rounded-lg">Cancel</button>
              <button type="submit" className="btn-olive py-2 px-5 rounded-lg"><Save size={14} /> Save Reel</button>
            </div>
          </div>
        </form>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {reels.map((r) => (
          <div key={r.id} className="glass-card rounded-2xl overflow-hidden flex flex-col">
            <div className="aspect-[9/14] relative bg-obsidian-900">
              <img src={r.poster_url || '/images/prod-chiffon.jpg'} alt={r.title} className="w-full h-full object-cover" />
              <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-white/90 text-[#182414] text-[9px] font-mono font-semibold uppercase">
                #{r.sort_order} · {r.active ? 'LIVE' : 'HIDDEN'}
              </span>
            </div>
            <div className="p-3.5 space-y-2 mt-auto">
              <div className="inline-flex items-center gap-1 text-[10px] font-mono text-olive-300">
                <Instagram size={11} /> {r.views} views
              </div>
              <div className="font-serif text-lg text-bone-100 leading-tight line-clamp-1">{r.title}</div>
              <div className="flex gap-2 pt-2 border-t border-obsidian-800">
                <button onClick={() => setEditing(r)} className="btn-olive-outline flex-1 py-1.5 rounded-lg">Edit</button>
                <button
                  onClick={async () => { await removeReel(r.id); toast.success('Reel deleted'); load() }}
                  className="p-2 rounded-lg border border-red-500/25 text-red-500 hover:bg-red-50"
                >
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
