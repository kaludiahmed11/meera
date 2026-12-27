import { useEffect, useState } from 'react'
import { Download, Search, Crown, Globe2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { fetchCustomers, updateCustomer, downloadCSV } from '../../lib/api'

const TIER_STYLE = {
  vip: 'bg-brass/15 text-brass border-brass/35',
  wholesale: 'bg-olive-400/20 text-olive-200 border-olive-400/40',
  retail: 'bg-obsidian-800 text-bone-300 border-bone-500/25',
}

export default function CustomersAdmin() {
  const [list, setList] = useState([])
  const [search, setSearch] = useState('')

  const load = () => fetchCustomers().then(setList)
  useEffect(() => { load() }, [])

  const filtered = list.filter(c =>
    !search.trim() ||
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.city || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.country || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-olive-300">Client Intelligence</p>
          <h1 className="font-serif text-4xl font-light mt-1">Customers CRM</h1>
        </div>
        <button
          onClick={() => downloadCSV('meera-customers.csv', filtered)}
          className="btn-olive-outline py-2.5 px-4 rounded-lg w-fit"
        >
          <Download size={14} /> Export CSV
        </button>
      </div>

      <div className="relative max-w-md">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-olive-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, city or country…" className="input-dark pl-10 text-xs" />
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[10px] font-mono uppercase tracking-wider text-bone-400 bg-obsidian-900/70 border-b border-olive-500/15">
              <tr>
                <th className="p-4">Client</th>
                <th className="py-4 pr-3">Location</th>
                <th className="py-4 pr-3">Orders</th>
                <th className="py-4 pr-3">Lifetime Value (LTV)</th>
                <th className="py-4 pr-4">Tier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-olive-500/10">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-olive-500/[0.04]">
                  <td className="p-4">
                    <div className="text-bone-100 font-medium flex items-center gap-1.5">
                      {c.tier === 'vip' && <Crown size={12} className="text-brass" />} {c.name}
                    </div>
                    <div className="text-[10px] font-mono text-bone-500">{c.phone} {c.email ? `· ${c.email}` : ''}</div>
                  </td>
                  <td className="py-3 pr-3 text-bone-300">
                    <span className="inline-flex items-center gap-1"><Globe2 size={12} className="text-olive-400" /> {c.city}, {c.country}</span>
                  </td>
                  <td className="py-3 pr-3 font-mono text-bone-200">{c.order_count}</td>
                  <td className="py-3 pr-3 font-mono font-semibold text-olive-200">₹{Number(c.total_spent).toLocaleString('en-IN')}</td>
                  <td className="py-3 pr-4">
                    <select
                      value={c.tier}
                      onChange={async (e) => {
                        await updateCustomer(c.id, { tier: e.target.value, notes: c.notes || '' })
                        toast.success(`Updated ${c.name} → ${e.target.value.toUpperCase()}`)
                        load()
                      }}
                      className={`px-2 py-1 rounded border text-[10px] font-mono uppercase bg-transparent cursor-pointer ${TIER_STYLE[c.tier]}`}
                    >
                      <option value="retail" className="bg-obsidian-900">Retail</option>
                      <option value="wholesale" className="bg-obsidian-900">Wholesale</option>
                      <option value="vip" className="bg-obsidian-900">VIP</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
