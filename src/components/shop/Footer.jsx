import { Link } from 'react-router-dom'
import { MapPin, Phone, Mail, Clock, ArrowUpRight, Globe2 } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import { BrandLogo } from '../MotionPrimitives'

export default function Footer() {
  const { settings, openInquiry, waLink } = useStore()

  return (
    <footer className="relative bg-olive-950 text-[#E6ECE1] pt-14 sm:pt-20 pb-8 sm:pb-10 overflow-hidden">
      <div className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 h-56 w-[70vw] rounded-full bg-olive-600/20 blur-[110px]" />
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-12 pb-12 sm:pb-16 border-b border-white/10">
          {/* Brand Column */}
          <div>
            <BrandLogo size="lg" subtitle="Couture & Global Export" light />
            <p className="text-sm text-[#B7C3B0] leading-relaxed mt-6 max-w-xs">
              Premier Surat exporter &amp; retail atelier for authentic Pakistani designer suits, bridal lehengas, velvet ensembles, sarees &amp; luxury lawn catalogs.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {['DHL Express', 'FedEx Air', 'World Export', '100% Original'].map((tag) => (
                <span key={tag} className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider border border-white/15 text-[#CFE0C2] rounded">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Collections */}
          <div>
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#CFE0C2] mb-6">
              Collections
            </h4>
            <ul className="space-y-3 text-sm text-[#B7C3B0]">
              {[
                ['All Couture', '/shop'],
                ['Pakistani Suits', '/shop?category=pakistani-suits'],
                ['Lawn & Cotton', '/shop?category=lawn-cotton'],
                ['Bridal Lehengas', '/shop?category=bridal-lehengas'],
                ['Velvet & Winter', '/shop?category=velvet-winter'],
                ['Designer Sarees', '/shop?category=sarees'],
              ].map(([label, to]) => (
                <li key={to}>
                  <Link to={to} className="hover:text-white inline-flex items-center gap-1 transition">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Trade & Export */}
          <div>
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#CFE0C2] mb-6">
              Export &amp; Support
            </h4>
            <ul className="space-y-3 text-sm text-[#B7C3B0]">
              <li>
                <Link to="/wholesale" className="hover:text-white transition">Wholesale &amp; Export Program</Link>
              </li>
              <li>
                <button onClick={() => openInquiry('')} className="hover:text-white transition">Request Bulk Rate Card</button>
              </li>
              <li>
                <a href={waLink('Hi Meera Enterprise! I want to track my order or inquire about shipping.')} target="_blank" rel="noreferrer" className="hover:text-white inline-flex items-center gap-1 transition">
                  WhatsApp Concierge <ArrowUpRight size={13} />
                </a>
              </li>
              <li>
                <Link to="/shop?wishlist=1" className="hover:text-white transition">Saved Wishlist</Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#CFE0C2] mb-6">
              Surat Flagship
            </h4>
            <div className="space-y-4 text-sm text-[#B7C3B0]">
              <div className="flex items-start gap-3">
                <MapPin size={16} className="text-[#9EC088] shrink-0 mt-0.5" />
                <span className="leading-relaxed">{settings.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={16} className="text-[#9EC088] shrink-0" />
                <div className="flex flex-col font-mono text-xs gap-0.5">
                  <a href={`tel:+${settings.whatsapp}`} className="hover:text-white">+{settings.whatsapp}</a>
                  {settings.secondary_phone && (
                    <a href={`tel:+${settings.secondary_phone}`} className="hover:text-white">+{settings.secondary_phone}</a>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={16} className="text-[#9EC088] shrink-0" />
                <a href={`mailto:${settings.email}`} className="hover:text-white">{settings.email}</a>
              </div>
              <div className="flex items-center gap-3">
                <Clock size={16} className="text-[#9EC088] shrink-0" />
                <span>{settings.working_hours}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#8F9D88]">
          <p>© {new Date().getFullYear()} {settings.store_name}. All rights reserved. Chowk Bazar, Surat, India.</p>
          <div className="flex items-center gap-2 font-mono uppercase tracking-wider text-[#B6C9A9]">
            <Globe2 size={13} />
            <span>Powered by Cloudflare Edge · D1 + R2</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
