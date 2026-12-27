import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { ArrowLeft, Save, Upload, X, Sparkles, ChevronLeft, ChevronRight, Star } from 'lucide-react'
import toast from 'react-hot-toast'
import { fetchProductById, fetchCategories, fetchBrands, saveProduct, uploadMedia } from '../../lib/api'

const EMPTY = {
  sku: '', name: '', brand: 'Adan Libas', category: 'pakistani-suits',
  description: '', price: 3499, original_price: 4899, wholesale_price: 2650, cost_price: 1950,
  moq: 6, stock: 20, low_stock_threshold: 5, badge: 'New',
  fabric: 'Pure Crinkle Chiffon', work_type: 'Resham & Zari', stitch_type: 'Semi-Stitched',
  pieces: 3, care: 'Dry Clean Only', weight_grams: 700,
  sizes: ['Unstitched', 'S', 'M', 'L', 'XL'],
  colors: ['Sage Olive'],
  images: ['/images/prod-chiffon.jpg'],
  featured: true, active: true,
}

export default function ProductForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [uploading, setUploading] = useState(false)
  const [sizeInput, setSizeInput] = useState('')
  const [colorInput, setColorInput] = useState('')

  useEffect(() => {
    fetchCategories().then(setCategories)
    fetchBrands().then(setBrands)
    if (id) {
      fetchProductById(id).then((p) => { if (p) setForm({ ...EMPTY, ...p }) })
    }
  }, [id])

  const retailMargin = form.price > 0 && form.cost_price > 0
    ? Math.round(((form.price - form.cost_price) / form.price) * 100)
    : 0
  const wholesaleMargin = form.wholesale_price > 0 && form.cost_price > 0
    ? Math.round(((form.wholesale_price - form.cost_price) / form.wholesale_price) * 100)
    : 0

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const { url } = await uploadMedia(file, 'products')
      setForm((f) => ({ ...f, images: [...(f.images || []), url] }))
      toast.success('Image uploaded (R2 / preview)')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) { toast.error('Product name required'); return }
    try {
      await saveProduct(form)
      toast.success(id ? 'Product updated!' : 'Product added!')
      navigate('/admin/products')
    } catch (err) {
      toast.error(err.message)
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/admin/products" className="inline-flex items-center gap-1.5 text-xs font-mono text-olive-300 hover:underline mb-2">
            <ArrowLeft size={13} /> Back to Inventory
          </Link>
          <h1 className="font-serif text-4xl font-light">{id ? 'Edit Product' : 'Add New Couture Piece'}</h1>
        </div>
        <button type="submit" className="btn-olive rounded-lg">
          <Save size={15} /> {id ? 'Save Changes' : 'Publish Product'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Main */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h3 className="font-medium text-bone-100">Core Details</h3>
            <div>
              <label className="label-dark">Product Name *</label>
              <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="input-dark" placeholder="e.g. Janira Fancy Chiffon by Adan Libas" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="label-dark">SKU</label>
                <input value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value.toUpperCase() })} className="input-dark font-mono text-xs" placeholder="Auto if empty" />
              </div>
              <div>
                <label className="label-dark">Designer Brand</label>
                <select value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })} className="input-dark">
                  {brands.map(b => <option key={b.id} value={b.name}>{b.name}</option>)}
                  <option value="Meera Couture">Meera Couture</option>
                </select>
              </div>
              <div>
                <label className="label-dark">Category</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="input-dark">
                  {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="label-dark">Description</label>
              <textarea rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="input-dark" />
            </div>
          </div>

          {/* Pricing & Live Margin Intelligence */}
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-bone-100 flex items-center gap-2"><Sparkles size={15} className="text-olive-300" /> Dual Pricing &amp; Margin Engine</h3>
              <div className="flex gap-3 text-[11px] font-mono">
                <span className="text-olive-300">Retail Margin: <strong>{retailMargin}%</strong></span>
                <span className="text-bone-300">B2B Margin: <strong>{wholesaleMargin}%</strong></span>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div><label className="label-dark">Retail Price (₹)</label><input type="number" value={form.price} onChange={e => setForm({ ...form, price: Number(e.target.value) })} className="input-dark font-mono" /></div>
              <div><label className="label-dark">MRP / Compare (₹)</label><input type="number" value={form.original_price || ''} onChange={e => setForm({ ...form, original_price: Number(e.target.value) })} className="input-dark font-mono" /></div>
              <div><label className="label-dark">Wholesale B2B (₹)</label><input type="number" value={form.wholesale_price || ''} onChange={e => setForm({ ...form, wholesale_price: Number(e.target.value) })} className="input-dark font-mono" /></div>
              <div><label className="label-dark">Unit Cost (₹)</label><input type="number" value={form.cost_price || ''} onChange={e => setForm({ ...form, cost_price: Number(e.target.value) })} className="input-dark font-mono" /></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="label-dark">Wholesale MOQ</label><input type="number" value={form.moq} onChange={e => setForm({ ...form, moq: Number(e.target.value) })} className="input-dark font-mono" /></div>
              <div><label className="label-dark">Stock Qty</label><input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: Number(e.target.value) })} className="input-dark font-mono" /></div>
              <div><label className="label-dark">Low-Stock Alert</label><input type="number" value={form.low_stock_threshold} onChange={e => setForm({ ...form, low_stock_threshold: Number(e.target.value) })} className="input-dark font-mono" /></div>
            </div>
          </div>

          {/* Fabric Specs */}
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <h3 className="font-medium text-bone-100">Craftsmanship &amp; Export Specs</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div><label className="label-dark">Fabric</label><input value={form.fabric} onChange={e => setForm({ ...form, fabric: e.target.value })} className="input-dark text-xs" /></div>
              <div><label className="label-dark">Embroidery / Work</label><input value={form.work_type} onChange={e => setForm({ ...form, work_type: e.target.value })} className="input-dark text-xs" /></div>
              <div>
                <label className="label-dark">Stitch Type</label>
                <select value={form.stitch_type} onChange={e => setForm({ ...form, stitch_type: e.target.value })} className="input-dark text-xs">
                  <option>Unstitched</option><option>Semi-Stitched</option><option>Stitched</option><option>Unstitched Blouse</option>
                </select>
              </div>
              <div><label className="label-dark">Pieces in Set</label><input type="number" value={form.pieces} onChange={e => setForm({ ...form, pieces: Number(e.target.value) })} className="input-dark font-mono text-xs" /></div>
              <div><label className="label-dark">Weight (grams)</label><input type="number" value={form.weight_grams} onChange={e => setForm({ ...form, weight_grams: Number(e.target.value) })} className="input-dark font-mono text-xs" /></div>
              <div><label className="label-dark">Badge Text</label><input value={form.badge} onChange={e => setForm({ ...form, badge: e.target.value })} className="input-dark text-xs" placeholder="New / Couture / -25%" /></div>
            </div>
          </div>
        </div>

        {/* Right Side: Media + Variants + Flags */}
        <div className="space-y-6">
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-medium text-bone-100">Product Images</h3>
              <span className="text-[10px] font-mono text-olive-300">#1 = Cover Photo</span>
            </div>
            <p className="text-[11px] text-bone-400">
              Drag photos to reorder, or use arrows / ★ to set the cover image.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {(form.images || []).map((src, i) => {
                const total = form.images.length
                const moveImage = (from, to) => {
                  if (to < 0 || to >= total || from === to) return
                  setForm((f) => {
                    const next = [...(f.images || [])]
                    const [item] = next.splice(from, 1)
                    next.splice(to, 0, item)
                    return { ...f, images: next }
                  })
                }
                return (
                  <div
                    key={`${i}-${src.slice(-24)}`}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', String(i))}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault()
                      const from = Number(e.dataTransfer.getData('text/plain'))
                      if (!Number.isNaN(from)) moveImage(from, i)
                    }}
                    className={`relative aspect-[3/4] rounded-lg overflow-hidden border bg-obsidian-900 cursor-grab active:cursor-grabbing ${
                      i === 0 ? 'border-olive-400 ring-1 ring-olive-400/40' : 'border-olive-500/20'
                    }`}
                  >
                    <img src={src} alt={`Design ${i + 1}`} className="w-full h-full object-cover object-top pointer-events-none" />
                    <span
                      className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold shadow-sm ${
                        i === 0 ? 'bg-olive-400 text-white' : 'bg-white/95 text-bone-100'
                      }`}
                    >
                      {i === 0 ? '#1 COVER' : `#${i + 1}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setForm(f => ({ ...f, images: f.images.filter((_, k) => k !== i) }))}
                      aria-label="Remove image"
                      className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-white/95 text-red-600 border border-red-200 flex items-center justify-center shadow-sm hover:bg-red-50"
                    >
                      <X size={12} />
                    </button>
                    {total > 1 && (
                      <div className="absolute bottom-1.5 inset-x-1.5 flex items-center justify-between gap-1 bg-black/65 backdrop-blur-sm rounded-md p-1">
                        <button
                          type="button"
                          disabled={i === 0}
                          onClick={() => moveImage(i, i - 1)}
                          aria-label="Move left"
                          className="h-6 w-6 rounded bg-white/90 text-bone-100 flex items-center justify-center disabled:opacity-35"
                        >
                          <ChevronLeft size={13} />
                        </button>
                        {i !== 0 ? (
                          <button
                            type="button"
                            onClick={() => moveImage(i, 0)}
                            title="Set as cover (#1)"
                            className="h-6 px-1.5 rounded bg-olive-400 text-white text-[9px] font-mono font-semibold inline-flex items-center gap-0.5"
                          >
                            <Star size={10} /> Cover
                          </button>
                        ) : (
                          <span className="text-[9px] font-mono text-[#CFE0C2] font-semibold">Main</span>
                        )}
                        <button
                          type="button"
                          disabled={i === total - 1}
                          onClick={() => moveImage(i, i + 1)}
                          aria-label="Move right"
                          className="h-6 w-6 rounded bg-white/90 text-bone-100 flex items-center justify-center disabled:opacity-35"
                        >
                          <ChevronRight size={13} />
                        </button>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
            <label className="flex flex-col items-center justify-center gap-2 border border-dashed border-olive-500/40 rounded-xl p-5 cursor-pointer hover:bg-olive-400/5 transition">
              <Upload size={18} className="text-olive-300" />
              <span className="text-xs text-bone-300">{uploading ? 'Optimizing…' : 'Upload Product Image'}</span>
              <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
            </label>
          </div>

          <div className="glass-card rounded-2xl p-6 space-y-4">
            <div>
              <label className="label-dark">Sizes</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {form.sizes.map(s => (
                  <span key={s} className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-olive-400/15 text-olive-200 text-[10px] font-mono">
                    {s}
                    <button type="button" onClick={() => setForm(f => ({ ...f, sizes: f.sizes.filter(x => x !== s) }))}><X size={10} /></button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input value={sizeInput} onChange={e => setSizeInput(e.target.value)} placeholder="Add size…" className="input-dark py-1.5 text-xs" />
                <button type="button" onClick={() => { if (sizeInput.trim()) { setForm(f => ({ ...f, sizes: [...f.sizes, sizeInput.trim()] })); setSizeInput('') } }} className="px-3 rounded-lg bg-olive-400/20 text-olive-200 text-xs">+</button>
              </div>
            </div>

            <div>
              <label className="label-dark">Shades / Colors</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {form.colors.map(c => (
                  <span key={c} className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-obsidian-800 text-bone-200 text-[10px]">
                    {c}
                    <button type="button" onClick={() => setForm(f => ({ ...f, colors: f.colors.filter(x => x !== c) }))}><X size={10} /></button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input value={colorInput} onChange={e => setColorInput(e.target.value)} placeholder="Add shade…" className="input-dark py-1.5 text-xs" />
                <button type="button" onClick={() => { if (colorInput.trim()) { setForm(f => ({ ...f, colors: [...f.colors, colorInput.trim()] })); setColorInput('') } }} className="px-3 rounded-lg bg-olive-400/20 text-olive-200 text-xs">+</button>
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-olive-500/15">
              <label className="flex items-center justify-between text-xs text-bone-200 cursor-pointer">
                <span>Active / Visible on Store</span>
                <input type="checkbox" checked={form.active} onChange={e => setForm({ ...form, active: e.target.checked })} className="accent-olive-400 h-4 w-4" />
              </label>
              <label className="flex items-center justify-between text-xs text-bone-200 cursor-pointer">
                <span>Featured on Homepage</span>
                <input type="checkbox" checked={form.featured} onChange={e => setForm({ ...form, featured: e.target.checked })} className="accent-olive-400 h-4 w-4" />
              </label>
            </div>
          </div>
        </div>
      </div>
    </form>
  )
}
