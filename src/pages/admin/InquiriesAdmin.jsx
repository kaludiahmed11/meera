import { useEffect, useState } from 'react'
import { Globe2, MessageCircle, Mail } from 'lucide-react'
import toast from 'react-hot-toast'
import { fetchInquiries, updateInquiry } from '../../lib/api'

const PIPELINE = ['new', 'quoted', 'negotiating', 'won', 'closed']
const BADGE = {
  new: 'bg-olive-400/20 text-olive-200 border-olive-400/40',
  quoted: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  negotiating: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  won: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  closed: 'bg-obsidian-800 text-bone-400 border-bone-500/25',
}

export default function InquiriesAdmin() {
  const [list, setList] = useState([])
  const [filter, setFilter] = useState('all')

  const load = () => fetchInquiries().then(setList)
  useEffect(() => { load() }, [])

  const shown = filter === 'all' ? list : list.filter(x => x.status === filter)

  const handleStatus = async (inq, status) => {
    await updateInquiry(inq.id, { status, notes: inq.notes || '' })
    toast.success(`Inquiry moved to ${status}`)
    load()
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-olive-300">Export Sales CRM</p>
        <h1 className="font-serif text-4xl font-light mt-1">B2B &amp; Wholesale Inquiries</h1>
      </div>

      <div className="flex gap-2 flex-wrap">
        {['all', ...PIPELINE].map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3.5 py-1.5 rounded-full text-[11px] font-mono uppercase border transition ${
              filter === s ? 'bg-olive-400 text-white border-olive-300 font-semibold' : 'border-olive-500/20 text-bone-400'
            }`}
          >
            {s} ({s === 'all' ? list.length : list.filter(x => x.status === s).length})
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {shown.map((inq) => {
          const phone = (inq.phone || '').replace(/\D/g, '')
          return (
            <div key={inq.id} className="glass-card rounded-2xl p-6 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-olive-300">
                    <Globe2 size={12} /> {inq.country}
                  </div>
                  <h3 className="font-serif text-2xl text-bone-100 mt-0.5">{inq.company_name || inq.contact_name}</h3>
                  <p className="text-xs text-bone-400">Attn: {inq.contact_name}</p>
                </div>
                <select
                  value={inq.status}
                  onChange={e => handleStatus(inq, e.target.value)}
                  className={`px-2.5 py-1 rounded border text-[10px] font-mono uppercase bg-transparent cursor-pointer ${BADGE[inq.status]}`}
                >
                  {PIPELINE.map(s => <option key={s} value={s} className="bg-obsidian-900 text-bone-100">{s}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs bg-obsidian-950/70 rounded-xl p-3 border border-olive-500/10">
                <div><div className="text-[9px] font-mono text-bone-500 uppercase">Product</div><div className="text-bone-200 truncate">{inq.product_name || 'Catalogue'}</div></div>
                <div><div className="text-[9px] font-mono text-bone-500 uppercase">Volume</div><div className="font-mono text-olive-200">{inq.quantity} pcs</div></div>
                <div><div className="text-[9px] font-mono text-bone-500 uppercase">Budget</div><div className="text-bone-200">{inq.budget || 'Flexible'}</div></div>
              </div>

              {inq.message && <p className="text-xs text-bone-300 leading-relaxed">{inq.message}</p>}

              <div className="flex gap-2 pt-2 border-t border-olive-500/10">
                {phone && (
                  <a
                    href={`https://wa.me/${phone}?text=${encodeURIComponent(`Hi ${inq.contact_name}, regarding your Meera Enterprise wholesale inquiry for ${inq.quantity} pcs of ${inq.product_name}:`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-wa/90 text-white text-[11px] font-semibold"
                  >
                    <MessageCircle size={13} /> Reply on WA
                  </a>
                )}
                {inq.email && (
                  <a href={`mailto:${inq.email}`} className="btn-olive-outline flex-1 py-2 rounded-lg">
                    <Mail size={13} /> Email Quote
                  </a>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
