import { useEffect, useState } from 'react'
import { Plus, Trash2, Upload } from 'lucide-react'
import toast from 'react-hot-toast'
import { fetchCategories, addCategory, removeCategory, fetchBrands, addBrand, removeBrand, uploadMedia } from '../../lib/api'

const toSlug = (str) =>
  String(str || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export default function CategoriesAdmin() {
  const [cats, setCats] = useState([])
  const [brands, setBrands] = useState([])
  const [catForm, setCatForm] = useState({ name: '', description: '', image_url: '/images/prod-chiffon.jpg' })
  const [brandName, setBrandName] = useState('')
  const [savingCat, setSavingCat] = useState(false)
  const [uploading, setUploading] = useState(false)

  const load = () => {
    fetchCategories().then(setCats)
    fetchBrands().then(setBrands)
  }
  useEffect(() => { load() }, [])

  const handleCatImg = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    try {
      const { url } = await uploadMedia(file, 'categories')
      setCatForm((f) => ({ ...f, image_url: url }))
      toast.success('Category image ready')
    } catch (err) {
      toast.error(err.message || 'Image upload failed')
    } finally {
      setUploading(false)
    }
  }

  const submitCat = async (e) => {
    e.preventDefault()
    const name = catForm.name.trim()
    if (!name) {
      toast.error('Enter a category name')
      return
    }
    setSavingCat(true)
    try {
      await addCategory({
        name,
        slug: toSlug(name) || `cat-${Date.now()}`,
        description: catForm.description.trim(),
        image_url: catForm.image_url || '/images/prod-chiffon.jpg',
        sort_order: cats.length + 1,
      })
      toast.success('Category saved to D1!')
      setCatForm({ name: '', description: '', image_url: '/images/prod-chiffon.jpg' })
      await load()
    } catch (err) {
      toast.error(err.message || 'Could not add category')
    } finally {
      setSavingCat(false)
    }
  }

  const submitBrand = async (e) => {
    e.preventDefault()
    const name = brandName.trim()
    if (!name) return
    try {
      await addBrand({ name, slug: toSlug(name), origin: 'Pakistan', sort_order: brands.length + 1 })
      toast.success('Designer house saved to D1!')
      setBrandName('')
      await load()
    } catch (err) {
      toast.error(err.message || 'Could not add designer house')
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-olive-300">Taxonomy</p>
        <h1 className="font-serif text-4xl font-light mt-1">Categories &amp; Designer Houses</h1>
      </div>

      {/* Categories */}
      <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-5">
        <h2 className="font-medium text-bone-100">Storefront Categories</h2>
        <form onSubmit={submitCat} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <input
            required
            value={catForm.name}
            onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
            placeholder="Category name (e.g. Festive Kurtis)"
            className="input-dark text-xs sm:col-span-3"
          />
          <input
            value={catForm.description}
            onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
            placeholder="Short description"
            className="input-dark text-xs sm:col-span-4"
          />
          <label className="btn-olive-outline py-2.5 px-3 rounded-lg cursor-pointer sm:col-span-2 text-[10px]">
            <Upload size={13} /> {uploading ? 'Wait…' : 'Photo'}
            <input type="file" accept="image/*" onChange={handleCatImg} className="hidden" />
          </label>
          <button type="submit" disabled={savingCat || uploading} className="btn-olive py-2.5 px-4 rounded-lg sm:col-span-3 disabled:opacity-60">
            <Plus size={14} /> {savingCat ? 'Saving…' : 'Add Category'}
          </button>
        </form>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {cats.map((c) => (
            <div key={c.id} className="rounded-xl overflow-hidden border border-[#E2E4DC] bg-white">
              <img src={c.image_url || '/images/prod-chiffon.jpg'} alt={c.name} className="w-full h-32 object-cover object-top" />
              <div className="p-3.5 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-serif text-lg text-bone-100 truncate">{c.name}</div>
                  <div className="text-[10px] font-mono text-olive-300 truncate">/{c.slug}</div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (!confirm(`Delete category "${c.name}"?`)) return
                    try {
                      await removeCategory(c.id)
                      toast.success('Category removed')
                      load()
                    } catch (err) {
                      toast.error(err.message || 'Could not remove')
                    }
                  }}
                  className="text-bone-500 hover:text-red-500 shrink-0 p-1"
                  aria-label="Delete category"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Brands */}
      <div className="glass-card rounded-2xl p-5 sm:p-6 space-y-5">
        <h2 className="font-medium text-bone-100">Designer Brands / Catalog Houses</h2>
        <form onSubmit={submitBrand} className="flex flex-col sm:flex-row gap-3 max-w-md">
          <input
            required
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            placeholder="e.g. Maria B, Sana Safinaz…"
            className="input-dark text-xs"
          />
          <button type="submit" className="btn-olive py-2.5 px-5 rounded-lg shrink-0">
            <Plus size={14} /> Add
          </button>
        </form>
        <div className="flex flex-wrap gap-2.5">
          {brands.map((b) => (
            <div key={b.id} className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-obsidian-900 border border-[#DFE2D8] text-xs text-bone-200">
              <span className="font-serif italic text-base text-olive-300">{b.name}</span>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await removeBrand(b.id)
                    toast.success('Removed')
                    load()
                  } catch (err) {
                    toast.error(err.message || 'Could not remove')
                  }
                }}
                className="text-bone-500 hover:text-red-500"
                aria-label="Delete brand"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
