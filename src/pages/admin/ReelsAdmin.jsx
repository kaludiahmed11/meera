import { useEffect, useState } from 'react'
import { Plus, Trash2, Save, Instagram } from 'lucide-react'
import toast from 'react-hot-toast'
import { fetchReels, upsertReel, removeReel } from '../../lib/api'

function extractReelCode(url) {
  if (!url) return ''
  const match = String(url).match(/instagram\.com\/(?:reel|reels|p)\/([A-Za-z0-9_-]+)/i)
  return match ? match[1] : ''
}

export default function ReelsAdmin() {
  const [reels, setReels] = useState([])
  const [urlInput, setUrlInput] = useState('')
  const [saving, setSaving] = useState(false)

  const load = () => fetchReels(true).then(setReels)
  useEffect(() => { load() }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    const clean = urlInput.trim()
    const code = extractReelCode(clean)
    if (!code) {
      toast.error('Paste a valid Instagram Reel URL (e.g. https://www.instagram.com/reel/ABC123/)')
      return
    }
    setSaving(true)
    try {
      await upsertReel({
        title: `Reel ${code}`,
        instagram_url: `https://www.instagram.com/reel/${code}/`,
        video_url: '',
        poster_url: '',
        caption: '',
        views: '',
        likes: '',
        tag: '',
        product_id: '',
        active: true,
        sort_order: reels.length + 1,
      })
      setUrlInput('')
      toast.success('Instagram Reel added — now live on your website!')
      await load()
    } catch (err) {
      toast.error(err.message || 'Could not save Reel')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-olive-300">Direct Embed</p>
        <h1 className="font-serif text-4xl font-light mt-1">Instagram Reels</h1>
        <p className="text-xs text-bone-400 mt-1">
          Paste an Instagram Reel URL below — it plays directly inside your website slideshow without redirecting.
        </p>
      </div>

      {/* ONLY Reel URL Input */}
      <form onSubmit={handleAdd} className="glass-card rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
        <div className="flex-1">
          <label className="label-dark">Instagram Reel URL</label>
          <input
            required
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://www.instagram.com/reel/XXXXXXXXX/"
            className="input-dark font-mono text-xs"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="btn-olive py-2.5 px-6 rounded-lg shrink-0 disabled:opacity-60"
        >
          {saving ? <Save size={14} /> : <Plus size={14} />}
          {saving ? 'Adding…' : 'Add Reel'}
        </button>
      </form>

      {/* Added Reels Live Preview Grid */}
      {reels.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center text-sm text-bone-400">
          No reels added yet. Paste your first Instagram Reel link above.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {reels.map((r, i) => {
            const code = extractReelCode(r.instagram_url)
            const embedUrl = code ? `https://www.instagram.com/reel/${code}/embed/` : ''
            return (
              <div key={r.id} className="glass-card rounded-2xl overflow-hidden flex flex-col">
                <div className="aspect-[9/14] bg-[#F3F4EE] relative overflow-hidden">
                  {embedUrl ? (
                    <iframe
                      src={embedUrl}
                      title={`Reel ${i + 1}`}
                      className="w-full h-full border-0 bg-white"
                      allow="autoplay; clipboard-write; encrypted-media; picture-in-picture"
                      allowFullScreen
                      loading="lazy"
                    />
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center p-4 text-center text-xs text-bone-400 gap-2">
                      <Instagram size={22} className="text-olive-300" />
                      <span>Sample placeholder URL — delete and paste a real <code className="font-mono">instagram.com/reel/...</code> link.</span>
                    </div>
                  )}
                </div>
                <div className="p-3.5 flex items-center justify-between gap-2 border-t border-[#ECEEE7]">
                  <span className="font-mono text-[10px] text-bone-400 truncate">
                    #{i + 1} · {r.instagram_url}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!confirm('Remove this reel?')) return
                      await removeReel(r.id)
                      toast.success('Reel removed')
                      load()
                    }}
                    className="p-2 rounded-lg border border-red-200 text-red-500 hover:bg-red-50 shrink-0"
                    title="Delete reel"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
