import { useEffect, useMemo, useState } from 'react'
import { Search, Download, Printer, MessageCircle, X, Truck } from 'lucide-react'
import toast from 'react-hot-toast'
import { fetchOrders, updateOrder, downloadCSV } from '../../lib/api'
import { useStore } from '../../context/StoreContext'

const STATUSES = ['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']
const STATUS_STYLE = {
  pending: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  confirmed: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  processing: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  shipped: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  delivered: 'bg-olive-400/20 text-olive-200 border-olive-400/40',
  cancelled: 'bg-red-500/15 text-red-300 border-red-500/30',
}

export default function OrdersAdmin() {
  const { settings } = useStore()
  const [orders, setOrders] = useState([])
  const [status, setStatus] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [active, setActive] = useState(null)

  const load = () => fetchOrders().then(setOrders)
  useEffect(() => { load() }, [])

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (status !== 'all' && o.status !== status) return false
      if (typeFilter !== 'all' && o.order_type !== typeFilter) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        if (
          !(o.order_number || '').toLowerCase().includes(q) &&
          !(o.customer_name || '').toLowerCase().includes(q) &&
          !(o.customer_country || '').toLowerCase().includes(q)
        ) return false
      }
      return true
    })
  }, [orders, status, typeFilter, search])

  const patchOrder = async (id, patch) => {
    const updated = await updateOrder(id, patch)
    toast.success(`Order updated`)
    if (active?.id === id) setActive(updated || { ...active, ...patch })
    load()
  }

  const waUpdate = (o) => {
    const phone = (o.customer_phone || '').replace(/\D/g, '')
    const msg = `Hi ${o.customer_name}, update on your Meera Enterprise order *${o.order_number}*:\nStatus: *${o.status.toUpperCase()}*${o.tracking_number ? `\nCourier: ${o.courier}\nTracking: ${o.tracking_number}` : ''}\nThank you for shopping with us!`
    return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 no-print">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-olive-300">Fulfillment &amp; Invoices</p>
          <h1 className="font-serif text-4xl font-light mt-1">Orders Pipeline</h1>
        </div>
        <button
          onClick={() => downloadCSV('meera-orders.csv', filtered.map(o => ({
            OrderNo: o.order_number, Client: o.customer_name, Country: o.customer_country,
            Type: o.order_type, Status: o.status, Payment: o.payment_status, TotalINR: o.total_amount, Tracking: o.tracking_number,
          })))}
          className="btn-olive-outline py-2.5 px-4 rounded-lg w-fit"
        >
          <Download size={14} /> Export CSV
        </button>
      </div>

      {/* Pipeline Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-print">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`px-3.5 py-1.5 rounded-full text-[11px] font-mono uppercase tracking-wider border whitespace-nowrap transition ${
              status === s ? 'bg-olive-400 text-white border-olive-300 font-semibold' : 'border-olive-500/20 text-bone-400 hover:text-bone-100'
            }`}
          >
            {s} ({s === 'all' ? orders.length : orders.filter(o => o.status === s).length})
          </button>
        ))}
      </div>

      {/* Search + Type */}
      <div className="glass-card rounded-xl p-4 flex flex-wrap gap-3 no-print">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-olive-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search order #, client, country…" className="input-dark pl-9 text-xs" />
        </div>
        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="input-dark w-auto text-xs">
          <option value="all">All Order Types</option>
          <option value="retail">Retail Orders</option>
          <option value="wholesale">Wholesale Export</option>
        </select>
      </div>

      {/* Orders Table */}
      <div className="glass-card rounded-2xl overflow-hidden no-print">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[10px] font-mono uppercase tracking-wider text-bone-400 bg-obsidian-900/70 border-b border-olive-500/15">
              <tr>
                <th className="p-4">Order #</th>
                <th className="py-4 pr-3">Customer</th>
                <th className="py-4 pr-3">Type</th>
                <th className="py-4 pr-3">Total</th>
                <th className="py-4 pr-3">Payment</th>
                <th className="py-4 pr-3">Status</th>
                <th className="py-4 pr-4 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-olive-500/10">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-olive-500/[0.04] cursor-pointer" onClick={() => setActive(o)}>
                  <td className="p-4 font-mono text-olive-200">{o.order_number}</td>
                  <td className="py-3 pr-3">
                    <div className="text-bone-100 font-medium">{o.customer_name}</div>
                    <div className="text-[10px] text-bone-500">{o.customer_city}, {o.customer_country}</div>
                  </td>
                  <td className="py-3 pr-3 uppercase font-mono text-[10px] text-bone-300">{o.order_type}</td>
                  <td className="py-3 pr-3 font-mono font-semibold text-bone-100">₹{Number(o.total_amount).toLocaleString('en-IN')}</td>
                  <td className="py-3 pr-3 uppercase font-mono text-[10px] text-bone-400">{o.payment_status}</td>
                  <td className="py-3 pr-3">
                    <span className={`px-2 py-0.5 rounded border text-[10px] font-mono uppercase ${STATUS_STYLE[o.status]}`}>{o.status}</span>
                  </td>
                  <td className="py-3 pr-4 text-right font-mono text-olive-300 hover:underline">Open →</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-over Detail & Printable Invoice Modal */}
      {active && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex justify-end" onClick={() => setActive(null)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl h-full bg-obsidian-950 border-l border-olive-500/25 p-6 overflow-y-auto space-y-6"
          >
            <div className="flex items-start justify-between border-b border-olive-500/15 pb-4 no-print">
              <div>
                <p className="font-mono text-xs text-olive-300">{active.order_number} · {active.order_type.toUpperCase()}</p>
                <h2 className="font-serif text-3xl text-bone-100">{active.customer_name}</h2>
              </div>
              <button onClick={() => setActive(null)} className="text-bone-400 hover:text-bone-100"><X size={22} /></button>
            </div>

            {/* Printable Invoice Header */}
            <div className="glass-card rounded-xl p-5 space-y-3 print:border print:border-black print:bg-white print:text-black">
              <div className="flex justify-between items-start border-b border-olive-500/15 pb-3">
                <div>
                  <div className="font-serif text-2xl font-semibold">{settings.store_name}</div>
                  <div className="text-[11px] text-bone-400 max-w-xs">{settings.address}</div>
                </div>
                <div className="text-right font-mono text-xs">
                  <div className="text-olive-300">TAX / EXPORT INVOICE</div>
                  <div>{active.order_number}</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <div className="text-[10px] font-mono uppercase text-bone-500">Bill / Ship To</div>
                  <div className="font-medium mt-0.5">{active.customer_name}</div>
                  <div className="text-bone-400">{active.address}</div>
                  <div className="text-bone-400">{active.customer_city}, {active.customer_country}</div>
                  <div className="font-mono text-[11px] text-olive-300 mt-1">{active.customer_phone}</div>
                </div>
                <div className="text-right text-bone-300 space-y-1">
                  <div>Method: <strong className="uppercase">{active.payment_method}</strong></div>
                  <div>Currency: <strong>{active.currency}</strong></div>
                  {active.coupon_code && <div>Coupon: <strong className="text-olive-300">{active.coupon_code}</strong></div>}
                </div>
              </div>
              <div className="border-t border-olive-500/15 pt-3 space-y-2">
                {(active.items || []).map((it, idx) => (
                  <div key={idx} className="flex justify-between text-xs">
                    <span>{it.name} <span className="text-bone-500">({it.size} × {it.qty})</span></span>
                    <span className="font-mono">₹{Number(it.price * it.qty).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-olive-500/15 pt-3 text-xs font-mono space-y-1">
                <div className="flex justify-between text-bone-400"><span>Subtotal</span><span>₹{Number(active.subtotal || 0).toLocaleString('en-IN')}</span></div>
                {Number(active.discount_amount) > 0 && <div className="flex justify-between text-olive-300"><span>Discount</span><span>-₹{Number(active.discount_amount).toLocaleString('en-IN')}</span></div>}
                <div className="flex justify-between text-bone-400"><span>Shipping</span><span>₹{Number(active.shipping_amount || 0).toLocaleString('en-IN')}</span></div>
                <div className="flex justify-between text-bone-400"><span>Tax / GST</span><span>₹{Number(active.tax_amount || 0).toLocaleString('en-IN')}</span></div>
                <div className="flex justify-between text-sm font-semibold text-olive-200 pt-1"><span>Grand Total</span><span>₹{Number(active.total_amount).toLocaleString('en-IN')}</span></div>
              </div>
            </div>

            {/* Fulfillment Controls */}
            <div className="space-y-4 no-print">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-dark">Fulfillment Status</label>
                  <select value={active.status} onChange={e => patchOrder(active.id, { status: e.target.value })} className="input-dark text-xs">
                    {STATUSES.filter(s => s !== 'all').map(s => <option key={s} value={s}>{s.toUpperCase()}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label-dark">Payment Status</label>
                  <select value={active.payment_status} onChange={e => patchOrder(active.id, { payment_status: e.target.value })} className="input-dark text-xs">
                    {['unpaid', 'partial', 'paid', 'cod', 'refunded'].map(s => <option key={s} value={s}>{s.toUpperCase()}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-dark flex items-center gap-1"><Truck size={11} /> Courier</label>
                  <input
                    value={active.courier || ''}
                    onChange={e => setActive({ ...active, courier: e.target.value })}
                    onBlur={e => patchOrder(active.id, { courier: e.target.value })}
                    placeholder="DHL / FedEx / BlueDart"
                    className="input-dark text-xs"
                  />
                </div>
                <div>
                  <label className="label-dark">Tracking Number</label>
                  <input
                    value={active.tracking_number || ''}
                    onChange={e => setActive({ ...active, tracking_number: e.target.value })}
                    onBlur={e => patchOrder(active.id, { tracking_number: e.target.value })}
                    placeholder="AWB / Tracking ID"
                    className="input-dark font-mono text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <a href={waUpdate(active)} target="_blank" rel="noreferrer" className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-lg bg-wa text-white font-semibold text-xs uppercase tracking-wider">
                  <MessageCircle size={15} /> Send WA Update
                </a>
                <button onClick={() => window.print()} className="btn-olive-outline flex-1 rounded-lg py-3">
                  <Printer size={15} /> Print Invoice
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
