import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell,
} from 'recharts'
import { format, subDays, eachDayOfInterval } from 'date-fns'
import {
  IndianRupee, ShoppingBag, Package, AlertTriangle, Globe2, TrendingUp,
  ArrowUpRight, Plus, Clock,
} from 'lucide-react'
import { fetchAnalytics } from '../../lib/api'

const STATUS_STYLES = {
  pending: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  confirmed: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  processing: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  shipped: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
  delivered: 'bg-olive-400/20 text-olive-200 border-olive-400/40',
  cancelled: 'bg-red-500/15 text-red-300 border-red-500/30',
}

export default function Dashboard() {
  const [data, setData] = useState({ orders: [], products: [], customers: [], inquiries: [], logs: [] })
  const [range, setRange] = useState(14)
  const [loading, setLoading] = useState(true)

  const load = () => fetchAnalytics().then((r) => { setData(r); setLoading(false) })

  useEffect(() => {
    load()
    window.addEventListener('meera-db-updated', load)
    return () => window.removeEventListener('meera-db-updated', load)
  }, [])

  const { orders, products, inquiries, logs } = data

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled')
    const revenue = validOrders.reduce((s, o) => s + Number(o.total_amount || 0), 0)
    const aov = validOrders.length ? Math.round(revenue / validOrders.length) : 0
    const lowStock = products.filter((p) => Number(p.stock) <= Number(p.low_stock_threshold || 5))
    const openInq = inquiries.filter((i) => i.status === 'new' || i.status === 'negotiating').length
    const wholesaleRev = validOrders.filter(o => o.order_type === 'wholesale').reduce((s, o) => s + Number(o.total_amount || 0), 0)
    return { revenue, aov, lowStock, openInq, wholesaleRev, validCount: validOrders.length }
  }, [orders, products, inquiries])

  const chartData = useMemo(() => {
    const days = eachDayOfInterval({ start: subDays(new Date(), range - 1), end: new Date() })
    return days.map((day) => {
      const ds = format(day, 'yyyy-MM-dd')
      const dayOrders = orders.filter((o) => (o.created_at || '').startsWith(ds) && o.status !== 'cancelled')
      return {
        date: format(day, 'dd MMM'),
        revenue: dayOrders.reduce((s, o) => s + Number(o.total_amount || 0), 0),
        orders: dayOrders.length,
      }
    })
  }, [orders, range])

  const categoryData = useMemo(() => {
    const map = {}
    products.forEach((p) => {
      map[p.category] = (map[p.category] || 0) + Number(p.sales_count || 0)
    })
    return Object.entries(map)
      .map(([name, units]) => ({ name: name.replace('-', ' '), units }))
      .sort((a, b) => b.units - a.units)
      .slice(0, 6)
  }, [products])

  const topProducts = useMemo(
    () => [...products].sort((a, b) => (b.sales_count || 0) - (a.sales_count || 0)).slice(0, 5),
    [products]
  )

  if (loading) {
    return <div className="py-20 text-center font-serif text-2xl text-olive-300 animate-pulse">Loading Command Center…</div>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.28em] text-olive-300">Executive Overview</p>
          <h1 className="font-serif text-4xl font-light text-bone-100 mt-1">Command Center</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/products/new" className="btn-olive py-2.5 px-5 rounded-lg">
            <Plus size={14} /> Add Product
          </Link>
          <Link to="/admin/orders" className="btn-olive-outline py-2.5 px-5 rounded-lg">
            Manage Orders
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'Gross Revenue', value: `₹${metrics.revenue.toLocaleString('en-IN')}`, sub: `B2B Export: ₹${metrics.wholesaleRev.toLocaleString('en-IN')}`, icon: IndianRupee },
          { label: 'Orders / AOV', value: `${metrics.validCount}`, sub: `Avg. Order: ₹${metrics.aov.toLocaleString('en-IN')}`, icon: ShoppingBag },
          { label: 'Low Stock Alerts', value: metrics.lowStock.length, sub: `${products.filter(p => p.active).length} active SKUs total`, icon: AlertTriangle, alert: metrics.lowStock.length > 0 },
          { label: 'Open B2B Quotes', value: metrics.openInq, sub: `${inquiries.length} total export leads`, icon: Globe2 },
        ].map(({ label, value, sub, icon: Icon, alert }) => (
          <div key={label} className={`glass-card rounded-2xl p-5 border ${alert ? 'border-amber-500/35' : 'border-olive-500/15'}`}>
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-bone-400">{label}</span>
              <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${alert ? 'bg-amber-500/15 text-amber-300' : 'bg-olive-400/15 text-olive-300'}`}>
                <Icon size={17} />
              </div>
            </div>
            <div className="font-mono text-2xl sm:text-3xl font-semibold text-bone-100">{value}</div>
            <div className="text-[11px] text-bone-400 mt-1.5">{sub}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 glass-card rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h3 className="font-medium text-bone-100 flex items-center gap-2">
                <TrendingUp size={16} className="text-olive-300" /> Revenue Trajectory
              </h3>
              <p className="text-xs text-bone-400 mt-0.5">Live daily order revenue (INR equivalent)</p>
            </div>
            <div className="flex gap-1 bg-obsidian-950 p-1 rounded-lg border border-olive-500/20">
              {[7, 14, 30].map((d) => (
                <button
                  key={d}
                  onClick={() => setRange(d)}
                  className={`px-3 py-1 rounded text-[10px] font-mono transition ${range === d ? 'bg-olive-400 text-white font-semibold' : 'text-bone-400 hover:text-bone-100'}`}
                >
                  {d}D
                </button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="oliveGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9CB56B" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#9CB56B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fill: '#9BA392', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#9BA392', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#0D100D', border: '1px solid rgba(141,166,94,0.35)', borderRadius: 10, color: '#F6F4EE', fontSize: 12 }}
                formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Revenue']}
              />
              <Area type="monotone" dataKey="revenue" stroke="#A8BF7B" strokeWidth={2} fill="url(#oliveGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Category Sales Chart */}
        <div className="glass-card rounded-2xl p-6">
          <h3 className="font-medium text-bone-100 mb-1">Units Sold by Category</h3>
          <p className="text-xs text-bone-400 mb-5">All-time catalog velocity</p>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={categoryData} layout="vertical" margin={{ left: 10 }}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" tick={{ fill: '#C8C2B2', fontSize: 10 }} width={92} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#0D100D', border: '1px solid rgba(141,166,94,0.35)', borderRadius: 10, fontSize: 12 }} />
              <Bar dataKey="units" radius={[0, 6, 6, 0]}>
                {categoryData.map((_, idx) => (
                  <Cell key={idx} fill={idx === 0 ? '#A8BF7B' : idx === 1 ? '#8DA65E' : '#536D35'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom 3-Column Operations Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Recent Orders */}
        <div className="xl:col-span-2 glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-bone-100">Recent Orders</h3>
            <Link to="/admin/orders" className="text-xs font-mono text-olive-300 hover:underline inline-flex items-center gap-1">
              View All <ArrowUpRight size={13} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="text-[10px] font-mono uppercase tracking-wider text-bone-500 border-b border-olive-500/15">
                <tr>
                  <th className="py-2.5 pr-3">Order</th>
                  <th className="py-2.5 pr-3">Client</th>
                  <th className="py-2.5 pr-3">Type</th>
                  <th className="py-2.5 pr-3">Total</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-olive-500/10">
                {orders.slice(0, 6).map((o) => (
                  <tr key={o.id} className="hover:bg-olive-500/[0.04]">
                    <td className="py-3 pr-3 font-mono text-olive-200">{o.order_number}</td>
                    <td className="py-3 pr-3">
                      <div className="text-bone-100 font-medium">{o.customer_name}</div>
                      <div className="text-[10px] text-bone-500">{o.customer_city}, {o.customer_country}</div>
                    </td>
                    <td className="py-3 pr-3 uppercase font-mono text-[10px] text-bone-400">{o.order_type}</td>
                    <td className="py-3 pr-3 font-mono text-bone-100">₹{Number(o.total_amount).toLocaleString('en-IN')}</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded border text-[10px] font-mono uppercase ${STATUS_STYLES[o.status] || STATUS_STYLES.pending}`}>
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock + Top Products + Activity */}
        <div className="space-y-4">
          <div className="glass-card rounded-2xl p-5">
            <h3 className="font-medium text-bone-100 flex items-center gap-2 mb-3">
              <Package size={15} className="text-olive-300" /> Top Performers
            </h3>
            <div className="space-y-2.5">
              {topProducts.map((p) => (
                <div key={p.id} className="flex items-center gap-3">
                  <img src={p.images?.[0]} alt="" className="w-9 h-11 rounded object-cover border border-olive-500/20" />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-bone-100 truncate">{p.name}</div>
                    <div className="text-[10px] font-mono text-bone-500">{p.sales_count} sold · Stock {p.stock}</div>
                  </div>
                  <div className="text-xs font-mono text-olive-300">₹{p.price}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5">
            <h3 className="font-medium text-bone-100 flex items-center gap-2 mb-3">
              <Clock size={15} className="text-olive-300" /> Live Activity
            </h3>
            <div className="space-y-2.5">
              {logs.slice(0, 4).map((l) => (
                <div key={l.id} className="text-xs border-l-2 border-olive-500/40 pl-3 py-0.5">
                  <div className="text-bone-200">{l.details}</div>
                  <div className="text-[10px] font-mono text-bone-500 mt-0.5">{l.actor} · {l.entity}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
