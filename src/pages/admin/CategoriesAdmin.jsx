import { useEffect, useRef, useState } from 'react'
import { Plus, Trash2, Upload, Edit3, Save, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { fetchCategories, addCategory, updateCategory, removeCategory, fetchBrands, addBrand, removeBrand, uploadMedia } from '../../lib/api'

const toSlug = (str) =>
  String(str || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export default function CategoriesAdmin() {
  const [cats, setCats] = useState([])
  const [brands, setBrands] = useState([])
  const [catForm, setCatForm] = useState({ name: '', description: '', image_url: '/images/prod-chiffon.jpg' })
  const [editing, setEditing] = useState(null)
  const [brandName, setBrandName] = useState('')
  const [savingCat, setSavingCat] = useState(false)
  const [savingEdit, setSavingEdit] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadingEdit, setUploadingEdit] = useState(false)
  const editRef = useRef(null)

  const load = () => {
    fetchCategories().then(setCats)
    fetchBrands().then(setBrands)
  }
  useEffect(() => { load() }, [])

  const openEdit = (cat) => {
    setEditing({ ...cat })
    setTimeout(() => editRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50)
  }

  const handleCatImg = async (e, isEdit = false) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (isEdit) setUploadingEdit(true)
    else setUploading(true)
    try {
      const { url } = await uploadMedia(file, 'categories')
      if (isEdit) setEditing((prev) => ({ ...prev, image_url: url }))
      else setCatForm((f) => ({ ...f, image_url: url }))
      toast.success('Photo ready — click Save')
    } catch (err) {
      toast.error(err.message || 'Image upload failed')
    } finally {
      if (isEdit) setUploadingEdit(false)
      else setUploading(false)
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

  const submitEdit = async (e) => {
    e.preventDefault()
    const name = editing?.name?.trim()
    if (!name) {
      toast.error('Category name is required')
      return
    }
    setSavingEdit(true)
    try {
      await updateCategory(editing.id, {
        name,
        slug: toSlug(name) || editing.slug,
        description: (editing.description || '').trim(),
        image_url: editing.image_url || '/images/prod-chiffon.jpg',
        sort_order: Number(editing.sort_order || 0),
      })
      toast.success('Category updated & synced live!')
      setEditing(null)
      await load()
    } catch (err) {
      toast.error(err.message || 'Could not update category')
    } finally {
      setSavingEdit(false)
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

      {/* Edit Existing Category Modal/Panel */}
      {editing && (
        <form
          ref={editRef}
          onSubmit={submitEdit}
          className="glass-card rounded-2xl p-5 sm:p-6 border border-olive-400/50 space-y-5 scroll-mt-20"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-bone-100">Edit Category — {editing.name}</h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="p-2 rounded-full text-bone-400 hover:text-bone-100 hover:bg-obsidian-900"
              aria-label="Close editor"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
            {/* Live Photo Preview + Upload */}
            <div className="sm:col-span-4 space-y-2.5">
              <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#E2E4DC] bg-obsidian-900">
                <img
                  src={editing.image_url || '/images/prod-chiffon.jpg'}
                  alt={editing.name}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <label className="btn-olive-outline w-full py-2.5 px-3 rounded-lg cursor-pointer text-[10px]">
                <Upload size={13} /> {uploadingEdit ? 'Optimizing…' : 'Change Photo'}
                <input type="file" accept="image/*" onChange={(e) => handleCatImg(e, true)} className="hidden" />
              </label>
            </div>

            <div className="sm:col-span-8 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="label-dark">Category Name *</label>
                  <input
                    required
                    value={editing.name || ''}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="input-dark text-xs"
                  />
                </div>
                <div>
                  <label className="label-dark">Order</label>
                  <input
                    type="number"
                    min={0}
                    value={editing.sort_order ?? 1}
                    onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })}
                    className="input-dark font-mono text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="label-dark">Short Description</label>
                <textarea
                  rows={2}
                  value={editing.description || ''}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="input-dark text-xs"
                />
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="submit"
                  disabled={savingEdit || uploadingEdit}
                  className="btn-olive py-2.5 px-6 rounded-lg disabled:opacity-60"
                >
                  <Save size={14} /> {savingEdit ? 'Saving…' : 'Save Changes'}
                </button>
                <button type="button" onClick={() => setEditing(null)} className="btn-ghost-dark py-2.5 px-4 rounded-lg">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Categories List + Add Form */}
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
            <input type="file" accept="image/*" onChange={(e) => handleCatImg(e, false)} className="hidden" />
          </label>
          <button type="submit" disabled={savingCat || uploading} className="btn-olive py-2.5 px-4 rounded-lg sm:col-span-3 disabled:opacity-60">
            <Plus size={14} /> {savingCat ? 'Saving…' : 'Add Category'}
          </button>
        </form>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {cats.map((c) => (
            <div key={c.id} className="rounded-xl overflow-hidden border border-[#E2E4DC] bg-white flex flex-col">
              <div className="relative h-36 bg-obsidian-900 group">
                <img src={c.image_url || '/images/prod-chiffon.jpg'} alt={c.name} className="w-full h-full object-cover object-top" />
                <button
                  type="button"
                  onClick={() => openEdit(c)}
                  className="absolute bottom-2 right-2 px-2.5 py-1 rounded-full bg-white/95 text-[#182414] text-[10px] font-semibold inline-flex items-center gap-1 shadow hover:bg-olive-400 hover:text-white transition"
                >
                  <Edit3 size={11} /> Edit Photo
                </button>
              </div>
              <div className="p-3.5 flex items-start justify-between gap-2 mt-auto">
                <div className="min-w-0">
                  <div className="font-serif text-lg text-bone-100 truncate">{c.name}</div>
                  <div className="text-[10px] font-mono text-olive-300 truncate">/{c.slug}</div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(c)}
                    className="p-1.5 text-bone-400 hover:text-olive-400"
                    aria-label="Edit category"
                    title="Edit category"
                  >
                    <Edit3 size={14} />
                  </button>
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
                    className="p-1.5 text-bone-500 hover:text-red-500"
                    aria-label="Delete category"
                    title="Delete category"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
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
