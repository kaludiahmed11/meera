import { useEffect, useState } from 'react'
import { Plus, Trash2, Tag, Power } from 'lucide-react'
import toast from 'react-hot-toast'
import { fetchCoupons, addCoupon, toggleCoupon, removeCoupon } from '../../lib/api'

export default function CouponsAdmin() {
  const [coupons, setCoupons] = useState([])
  const [form, setForm] = useState({
    code: '', type: 'percent', value: 10, min_order: 2000, max_discount: 1500, applies_to: 'all', expires_at: '2027-12-31',
  })

  const load = () => fetchCoupons().then(setCoupons)
  useEffect(() => { load() }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.code.trim()) return
    await addCoupon(form)
    toast.success(`Coupon ${form.code.toUpperCase()} created`)
    setForm({ ...form, code: '' })
    load()
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-olive-300">Promotions Engine</p>
        <h1 className="font-serif text-4xl font-light mt-1">Coupons &amp; Discounts</h1>
      </div>

      <form onSubmit={handleCreate} className="glass-card rounded-2xl p-6 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 items-end">
        <div className="col-span-2 sm:col-span-2"><label className="label-dark">Code</label><input required value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="EID20" className="input-dark font-mono uppercase text-xs" /></div>
        <div><label className="label-dark">Type</label><select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="input-dark text-xs"><option value="percent">% Off</option><option value="fixed">₹ Flat</option></select></div>
        <div><label className="label-dark">Value</label><input type="number" value={form.value} onChange={e => setForm({ ...form, value: Number(e.target.value) })} className="input-dark font-mono text-xs" /></div>
        <div><label className="label-dark">Min Order (₹)</label><input type="number" value={form.min_order} onChange={e => setForm({ ...form, min_order: Number(e.target.value) })} className="input-dark font-mono text-xs" /></div>
        <div><label className="label-dark">Audience</label><select value={form.applies_to} onChange={e => setForm({ ...form, applies_to: e.target.value })} className="input-dark text-xs"><option value="all">All</option><option value="retail">Retail</option><option value="wholesale">B2B</option></select></div>
        <button type="submit" className="btn-olive py-2.5 px-4 rounded-lg"><Plus size={14} /> Add</button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {coupons.map((c) => (
          <div key={c.id} className="glass-card rounded-2xl p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between">
              <div className="inline-flex items-center gap-2 font-mono text-lg font-semibold text-olive-200">
                <Tag size={15} className="text-olive-400" /> {c.code}
              </div>
              <button
                onClick={async () => { await toggleCoupon(c.id, !c.active); load() }}
                className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase border inline-flex items-center gap-1 ${c.active ? 'bg-olive-400/20 border-olive-400/40 text-olive-200' : 'border-bone-500/30 text-bone-500'}`}
              >
                <Power size={10} /> {c.active ? 'Active' : 'Paused'}
              </button>
            </div>
            <div className="text-sm text-bone-200">
              {c.type === 'percent' ? `${c.value}% Off` : `₹${c.value} Flat Off`}
              <span className="text-bone-400 text-xs"> · Min ₹{c.min_order}</span>
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono text-bone-400 pt-3 border-t border-olive-500/10">
              <span>{c.applies_to.toUpperCase()} · Used {c.used_count}x</span>
              <button onClick={async () => { await removeCoupon(c.id); toast.success('Removed'); load() }} className="text-bone-500 hover:text-red-400">
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
