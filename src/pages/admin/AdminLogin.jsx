import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShieldCheck, ArrowRight, Cloud } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import { BrandLogo } from '../../components/MotionPrimitives'

export default function AdminLogin() {
  const { signIn, mode } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('admin@meeraexport.com')
  const [password, setPassword] = useState('meera2026')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await signIn(email, password)
      toast.success('Welcome to Meera Command Center')
      navigate('/admin')
    } catch (err) {
      toast.error(err.message || 'Sign in failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-obsidian-950 bg-grid-pattern flex items-center justify-center p-4 relative overflow-hidden">
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-olive-600/15 blur-[130px]" />
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md glass-dark rounded-2xl p-8 relative z-10 shadow-2xl"
      >
        <div className="flex flex-col items-center text-center mb-8">
          <BrandLogo size="lg" showText={false} />
          <h1 className="font-serif text-3xl text-bone-100 mt-5">Meera Command Center</h1>
          <p className="text-xs font-mono uppercase tracking-[0.22em] text-olive-300 mt-1.5 inline-flex items-center gap-1.5">
            <Cloud size={12} /> {mode === 'cloudflare' ? 'Cloudflare D1 + R2 Auth' : 'Preview Mode (D1-Ready)'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-dark">Admin Email</label>
            <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="input-dark font-mono text-xs" />
          </div>
          <div>
            <label className="label-dark">Password</label>
            <input required type="password" value={password} onChange={e => setPassword(e.target.value)} className="input-dark font-mono text-xs" />
          </div>
          <button disabled={loading} type="submit" className="btn-olive w-full rounded-lg mt-2 disabled:opacity-60">
            <ShieldCheck size={16} /> {loading ? 'Verifying…' : 'Enter Console'} <ArrowRight size={14} />
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-olive-500/15 text-center space-y-1">
          <p className="text-[10px] font-mono text-bone-400">
            Default access: <span className="text-olive-300">admin@meeraexport.com</span> / <span className="text-olive-300">meera2026</span>
          </p>
          <p className="text-[10px] text-bone-500">
            In Cloudflare production, set <code className="font-mono text-olive-400">JWT_SECRET</code> &amp; <code className="font-mono text-olive-400">ADMIN_PASSWORD</code> via Wrangler secrets.
          </p>
        </div>
      </motion.div>
    </div>
  )
}
