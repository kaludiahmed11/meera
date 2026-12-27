import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { fetchCategories, addCategory, removeCategory, fetchBrands, addBrand, removeBrand } from '../../lib/api'

export default function CategoriesAdmin() {
  const [cats, setCats] = useState([])
  const [brands, setBrands] = useState([])
  const [catForm, setCatForm] = useState({ name: '', description: '', image_url: '/images/prod-chiffon.jpg' })
  const [brandName, setBrandName] = useState('')

  const load = () => {
    fetchCategories().then(setCats)
    fetchBrands().then(setBrands)
  }
  useEffect(() => { load() }, [])

  const submitCat = async (e) => {
    e.preventDefault()
    if (!catForm.name.trim()) return
    await addCategory({ ...catForm, sort_order: cats.length + 1 })
    toast.success('Category added')
    setCatForm({ name: '', description: '', image_url: '/images/prod-chiffon.jpg' })
    load()
  }

  const submitBrand = async (e) => {
    e.preventDefault()
    if (!brandName.trim()) return
    await addBrand({ name: brandName.trim(), origin: 'Pakistan', sort_order: brands.length + 1 })
    toast.success('Designer house added')
    setBrandName('')
    load()
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-olive-300">Taxonomy</p>
        <h1 className="font-serif text-4xl font-light mt-1">Categories &amp; Designer Houses</h1>
      </div>

      {/* Categories */}
      <div className="glass-card rounded-2xl p-6 space-y-5">
        <h2 className="font-medium text-bone-100">Storefront Categories</h2>
        <form onSubmit={submitCat} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input required value={catForm.name} onChange={e => setCatForm({ ...catForm, name: e.target.value })} placeholder="Category name" className="input-dark text-xs" />
          <input value={catForm.description} onChange={e => setCatForm({ ...catForm, description: e.target.value })} placeholder="Short description" className="input-dark text-xs sm:col-span-2" />
          <button type="submit" className="btn-olive py-2.5 rounded-lg"><Plus size={14} /> Add Category</button>
        </form>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cats.map((c) => (
            <div key={c.id} className="rounded-xl overflow-hidden border border-olive-500/20 bg-obsidian-900">
              <img src={c.image_url || '/images/prod-chiffon.jpg'} alt="" className="w-full h-32 object-cover" />
              <div className="p-3.5 flex items-start justify-between gap-2">
                <div>
                  <div className="font-serif text-lg text-bone-100">{c.name}</div>
                  <div className="text-[10px] font-mono text-olive-300">/{c.slug}</div>
                </div>
                <button onClick={async () => { await removeCategory(c.id); toast.success('Removed'); load() }} className="text-bone-500 hover:text-red-400">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Brands */}
      <div className="glass-card rounded-2xl p-6 space-y-5">
        <h2 className="font-medium text-bone-100">Designer Brands / Catalog Houses</h2>
        <form onSubmit={submitBrand} className="flex gap-3 max-w-md">
          <input required value={brandName} onChange={e => setBrandName(e.target.value)} placeholder="e.g. Maria B, Sana Safinaz…" className="input-dark text-xs" />
          <button type="submit" className="btn-olive py-2.5 px-5 rounded-lg shrink-0"><Plus size={14} /> Add</button>
        </form>
        <div className="flex flex-wrap gap-2.5">
          {brands.map((b) => (
            <div key={b.id} className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-obsidian-900 border border-olive-500/25 text-xs text-bone-200">
              <span className="font-serif italic text-base text-olive-200">{b.name}</span>
              <button onClick={async () => { await removeBrand(b.id); toast.success('Removed'); load() }} className="text-bone-500 hover:text-red-400">
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
