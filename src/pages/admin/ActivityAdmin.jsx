import { useEffect, useState } from 'react'
import { Activity, Clock } from 'lucide-react'
import { fetchActivityLogs } from '../../lib/api'

export default function ActivityAdmin() {
  const [logs, setLogs] = useState([])
  useEffect(() => { fetchActivityLogs().then(setLogs) }, [])

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-olive-300">Governance &amp; Security</p>
        <h1 className="font-serif text-4xl font-light mt-1">Audit Logs</h1>
      </div>

      <div className="glass-card rounded-2xl divide-y divide-olive-500/10">
        {logs.map((l) => (
          <div key={l.id} className="p-4 sm:p-5 flex items-start gap-4 hover:bg-olive-500/[0.03]">
            <div className="h-9 w-9 rounded-lg bg-olive-400/15 border border-olive-400/25 text-olive-300 flex items-center justify-center shrink-0">
              <Activity size={15} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm text-bone-100">{l.details}</div>
              <div className="flex flex-wrap gap-3 text-[11px] font-mono text-bone-400 mt-1">
                <span>Actor: <strong className="text-olive-300">{l.actor}</strong></span>
                <span className="uppercase">{l.action} · {l.entity}</span>
                {l.entity_id && <span>Ref: {l.entity_id}</span>}
              </div>
            </div>
            <div className="text-[10px] font-mono text-bone-500 inline-flex items-center gap-1 shrink-0">
              <Clock size={11} /> {new Date(l.created_at).toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
