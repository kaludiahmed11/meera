import { useState } from 'react'
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom'
import {
  LayoutDashboard, Package, ShoppingBag, Users, Tag, Image, Settings,
  LogOut, ExternalLink, Menu, X, Globe2, Activity, Percent, Cloud, Film,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { BrandLogo } from '../../components/MotionPrimitives'

const NAV_ITEMS = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/products', icon: Package, label: 'Products & Stock' },
  { to: '/admin/orders', icon: ShoppingBag, label: 'Orders & Invoices' },
  { to: '/admin/inquiries', icon: Globe2, label: 'B2B Inquiries' },
  { to: '/admin/customers', icon: Users, label: 'Customers CRM' },
  { to: '/admin/coupons', icon: Percent, label: 'Coupons & Offers' },
  { to: '/admin/categories', icon: Tag, label: 'Categories & Brands' },
  { to: '/admin/hero', icon: Image, label: 'Hero Banner CMS' },
  { to: '/admin/reels', icon: Film, label: 'Instagram Reels' },
  { to: '/admin/activity', icon: Activity, label: 'Audit Logs' },
  { to: '/admin/settings', icon: Settings, label: 'Settings & Edge' },
]

export default function AdminLayout() {
  const { user, signOut, mode } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = () => {
    signOut()
    navigate('/admin/login')
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 py-6 border-b border-olive-500/15">
        <Link to="/admin">
          <BrandLogo size="sm" subtitle="Admin Console" />
        </Link>
        <div className="mt-4 inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-olive-400/10 border border-olive-400/25 text-[10px] font-mono text-olive-200">
          <span className={`h-1.5 w-1.5 rounded-full ${mode === 'cloudflare' ? 'bg-wa' : 'bg-olive-300'} animate-pulse`} />
          <Cloud size={11} />
          {mode === 'cloudflare' ? 'Cloudflare D1 Live' : 'Local Preview DB'}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all ${
                isActive
                  ? 'bg-olive-400/15 text-olive-200 border border-olive-400/30 shadow-[0_0_20px_rgba(110,133,71,0.12)]'
                  : 'text-bone-400 border border-transparent hover:text-bone-100 hover:bg-obsidian-800/70'
              }`
            }
          >
            <Icon size={16} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-olive-500/15 space-y-2">
        <Link
          to="/"
          target="_blank"
          className="flex items-center justify-center gap-2 w-full py-2 rounded-lg border border-olive-500/25 text-[11px] font-mono uppercase tracking-wider text-olive-200 hover:bg-olive-400/10 transition"
        >
          <ExternalLink size={13} /> View Storefront
        </Link>
        <div className="flex items-center justify-between pt-2 px-1">
          <div className="min-w-0">
            <div className="text-xs text-bone-100 truncate">{user?.name || 'Admin'}</div>
            <div className="text-[10px] font-mono text-bone-500 truncate">{user?.email}</div>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg text-bone-400 hover:text-red-400 hover:bg-red-500/10 transition"
            title="Sign out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-obsidian-950 text-bone-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-obsidian-900/90 border-r border-olive-500/15 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden bg-black/75 backdrop-blur-sm flex" onClick={() => setSidebarOpen(false)}>
          <aside onClick={(e) => e.stopPropagation()} className="w-64 h-full bg-obsidian-900 border-r border-olive-500/20 relative">
            <button onClick={() => setSidebarOpen(false)} className="absolute top-4 right-4 text-bone-400">
              <X size={20} />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-40 h-16 px-4 bg-obsidian-950/90 backdrop-blur-md border-b border-olive-500/15 flex items-center justify-between">
          <button onClick={() => setSidebarOpen(true)} className="text-bone-200 p-1">
            <Menu size={22} />
          </button>
          <span className="font-serif text-lg tracking-widest uppercase text-olive-200">Meera Admin</span>
          <Link to="/" className="text-olive-300"><ExternalLink size={18} /></Link>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
