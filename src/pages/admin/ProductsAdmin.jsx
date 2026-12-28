import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Download, Edit3, Trash2, AlertTriangle, CheckSquare, Square, Power } from 'lucide-react'
import toast from 'react-hot-toast'
import { fetchProducts, saveProduct, removeProduct, downloadCSV } from '../../lib/api'

export default function ProductsAdmin() {
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [stockFilter, setStockFilter] = useState('all')
  const [selected, setSelected] = useState([])

  const load = () => fetchProducts({ all: true }).then(setProducts)

  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (catFilter !== 'all' && p.category !== catFilter) return false
      if (stockFilter === 'low' && Number(p.stock) > Number(p.low_stock_threshold || 5)) return false
      if (stockFilter === 'out' && Number(p.stock) > 0) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        if (!p.name.toLowerCase().includes(q) && !(p.sku || '').toLowerCase().includes(q) && !(p.brand || '').toLowerCase().includes(q)) return false
      }
      return true
    })
  }, [products, search, catFilter, stockFilter])

  const toggleSelect = (id) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  const handleBulkToggle = async (active) => {
    for (const id of selected) {
      const p = products.find((x) => x.id === id)
      if (p) await saveProduct({ ...p, active })
    }
    toast.success(`${selected.length} products ${active ? 'activated' : 'hidden'}`)
    setSelected([])
    load()
  }

  const handleBulkDelete = async () => {
    if (!confirm(`Delete ${selected.length} selected products?`)) return
    for (const id of selected) await removeProduct(id)
    toast.success('Selected products removed')
    setSelected([])
    load()
  }

  const quickStockUpdate = async (p, newStock) => {
    await saveProduct({ ...p, stock: Math.max(0, Number(newStock)) })
    toast.success(`Stock updated: ${p.sku} → ${newStock}`)
    load()
  }

  const exportCSV = () => {
    downloadCSV(
      'meera-products.csv',
      filtered.map((p) => ({
        SKU: p.sku, Name: p.name, Brand: p.brand, Category: p.category,
        RetailPrice: p.price, WholesalePrice: p.wholesale_price || '', CostPrice: p.cost_price || '',
        MOQ: p.moq, Stock: p.stock, Active: p.active,
      }))
    )
    toast.success('CSV exported')
  }

  const categories = [...new Set(products.map((p) => p.category))]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-olive-300">Inventory Engine</p>
          <h1 className="font-serif text-4xl font-light mt-1">Products &amp; Stock</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="btn-olive-outline py-2.5 px-4 rounded-lg"><Download size={14} /> CSV</button>
          <Link to="/admin/products/new" className="btn-olive py-2.5 px-5 rounded-lg"><Plus size={14} /> Add Product</Link>
        </div>
      </div>

      {/* Filters */}
      <div className="glass-card rounded-xl p-4 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-olive-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search SKU, name, brand…" className="input-dark pl-9 text-xs" />
        </div>
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="input-dark w-auto text-xs">
          <option value="all">All Categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={stockFilter} onChange={(e) => setStockFilter(e.target.value)} className="input-dark w-auto text-xs">
          <option value="all">All Stock Levels</option>
          <option value="low">Low Stock Alert</option>
          <option value="out">Out of Stock</option>
        </select>
      </div>

      {/* Bulk Action Bar */}
      {selected.length > 0 && (
        <div className="bg-olive-900/80 border border-olive-400/40 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="font-mono text-olive-200">{selected.length} items selected</span>
          <div className="flex gap-2">
            <button onClick={() => handleBulkToggle(true)} className="px-3 py-1.5 rounded bg-olive-400 text-white font-semibold">Activate</button>
            <button onClick={() => handleBulkToggle(false)} className="px-3 py-1.5 rounded border border-olive-400/40 text-bone-100">Hide</button>
            <button onClick={handleBulkDelete} className="px-3 py-1.5 rounded bg-red-500/20 border border-red-500/40 text-red-300">Delete</button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[10px] font-mono uppercase tracking-wider text-bone-400 bg-obsidian-900/70 border-b border-olive-500/15">
              <tr>
                <th className="p-4 w-10">
                  <button
                    onClick={() => setSelected(selected.length === filtered.length ? [] : filtered.map((p) => p.id))}
                    className="text-olive-300"
                  >
                    {selected.length === filtered.length && filtered.length > 0 ? <CheckSquare size={15} /> : <Square size={15} />}
                  </button>
                </th>
                <th className="py-4 pr-3">Product</th>
                <th className="py-4 pr-3">Price</th>
                <th className="py-4 pr-3">Margin</th>
                <th className="py-4 pr-3">Stock</th>
                <th className="py-4 pr-3">Status</th>
                <th className="py-4 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-olive-500/10">
              {filtered.map((p) => {
                const margin = p.cost_price && p.price > 0 ? Math.round(((p.price - p.cost_price) / p.price) * 100) : null
                const isLow = Number(p.stock) <= Number(p.low_stock_threshold || 5)
                return (
                  <tr key={p.id} className="hover:bg-olive-500/[0.04]">
                    <td className="p-4">
                      <button onClick={() => toggleSelect(p.id)} className="text-olive-300">
                        {selected.includes(p.id) ? <CheckSquare size={15} /> : <Square size={15} />}
                      </button>
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-3">
                        <img src={p.images?.[0] || '/images/prod-chiffon.jpg'} alt="" className="w-11 h-14 rounded-lg object-cover border border-olive-500/20" />
                        <div className="min-w-0">
                          <div className="text-bone-100 font-medium line-clamp-1 max-w-xs">{p.name}</div>
                          <div className="text-[10px] font-mono text-olive-300 mt-0.5">{p.sku} · {p.brand} · {p.category}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-3 font-mono">
                      <div className="text-bone-100">₹{Number(p.price).toLocaleString('en-IN')}</div>
                      {p.original_price > p.price && (
                        <div className="text-[10px] text-bone-500 line-through">₹{Number(p.original_price).toLocaleString('en-IN')}</div>
                      )}
                    </td>
                    <td className="py-3 pr-3 font-mono">
                      {margin !== null ? (
                        <span className={margin >= 30 ? 'text-olive-300' : 'text-amber-300'}>{margin}%</span>
                      ) : <span className="text-bone-500">—</span>}
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-1.5">
                        <input
                          key={`${p.id}-${p.stock}`}
                          type="number"
                          min={0}
                          defaultValue={p.stock}
                          onBlur={(e) => {
                            if (Number(e.target.value) !== Number(p.stock)) quickStockUpdate(p, e.target.value)
                          }}
                          className={`w-16 bg-obsidian-950 border rounded px-2 py-1 font-mono text-xs ${
                            Number(p.stock) <= 0
                              ? 'border-red-400 text-red-600 bg-red-50 font-semibold'
                              : isLow
                                ? 'border-amber-500/50 text-amber-700'
                                : 'border-olive-500/20 text-bone-100'
                          }`}
                        />
                        {Number(p.stock) <= 0 ? (
                          <span className="text-[9px] font-mono font-semibold uppercase px-1.5 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 whitespace-nowrap">
                            Out
                          </span>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => quickStockUpdate(p, 0)}
                              title="Mark Out of Stock"
                              className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded border border-red-200 text-red-600 hover:bg-red-50 whitespace-nowrap"
                            >
                              Set 0
                            </button>
                            {isLow && <AlertTriangle size={14} className="text-amber-500" title="Low stock alert" />}
                          </>
                        )}
                      </div>
                    </td>
                    <td className="py-3 pr-3">
                      <button
                        onClick={async () => { await saveProduct({ ...p, active: !p.active }); load() }}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-mono uppercase ${
                          p.active ? 'bg-olive-400/15 border-olive-400/35 text-olive-200' : 'bg-obsidian-800 border-bone-500/30 text-bone-400'
                        }`}
                      >
                        <Power size={10} /> {p.active ? 'Live' : 'Hidden'}
                      </button>
                    </td>
                    <td className="py-3 pr-4 text-right">
                      <div className="inline-flex gap-1">
                        <Link to={`/admin/products/edit/${p.id}`} className="p-2 rounded-lg text-bone-300 hover:text-olive-200 hover:bg-olive-500/10">
                          <Edit3 size={15} />
                        </Link>
                        <button
                          onClick={async () => { if (confirm('Delete this product?')) { await removeProduct(p.id); toast.success('Deleted'); load() } }}
                          className="p-2 rounded-lg text-bone-400 hover:text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
