import { Globe2, PackageCheck, Video, ShieldCheck, ArrowRight, Layers } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import Navbar from '../../components/shop/Navbar'
import Footer from '../../components/shop/Footer'
import { Reveal, SpotlightCard } from '../../components/MotionPrimitives'

export default function WholesalePage() {
  const { openInquiry, waLink } = useStore()

  return (
    <div className="min-h-screen bg-obsidian-950 text-bone-100 overflow-x-clip">
      <Navbar />
      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 sm:py-20 space-y-16 sm:space-y-24">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <Reveal className="lg:col-span-7 space-y-6">
            <div className="eyebrow"><Globe2 size={13} /> B2B &amp; Global Export Division</div>
            <h1 className="font-serif text-5xl sm:text-7xl font-light leading-[0.98]">
              Direct Surat <em className="italic text-olive-300">Wholesale</em> for Global Boutiques.
            </h1>
            <p className="text-bone-300/85 max-w-xl leading-relaxed">
              Meera Enterprise supplies sealed original Pakistani catalogs and bridal couture at tiered wholesale slabs to boutiques, exhibition curators, and e-commerce resellers across 42+ countries.
            </p>
            <div className="flex flex-wrap gap-3.5 pt-2">
              <button onClick={() => openInquiry('Full Catalogue Wholesale')} className="btn-olive">
                Request Export Rate Card <ArrowRight size={15} />
              </button>
              <a href={waLink('Hi Meera Enterprise! I want to apply for a wholesale boutique account.')} target="_blank" rel="noreferrer" className="btn-olive-outline">
                Speak to Export Desk
              </a>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-5">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-olive-500/25">
              <img src="/images/hero-2.jpg" alt="Meera Enterprise bridal wholesale" className="w-full h-full object-cover" />
            </div>
          </Reveal>
        </section>

        {/* Tiered Slabs */}
        <section>
          <Reveal className="text-center mb-12">
            <div className="eyebrow justify-center mb-2">Volume Pricing</div>
            <h2 className="font-serif text-4xl sm:text-5xl font-light">Wholesale <em className="italic text-olive-300">Export Slabs</em></h2>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: 'Boutique Starter', moq: '1 – 3 Catalogs (8–24 pcs)', disc: 'Up to 18% Off Retail', feats: ['Original brand bags & inlay cards', 'Mix & match stitched / unstitched', 'Express courier dispatch (India & Global)'] },
              { name: 'Export Partner', moq: '4 – 10 Catalogs (32–80 pcs)', disc: 'Up to 28% Off Retail', feats: ['Code EXPORT15 extra wholesale slab', 'Dedicated WhatsApp account manager', 'Live video fabric verification', 'DHL / FedEx discounted air freight'], highlight: true },
              { name: 'Container / Distributor', moq: '100+ Pieces / Custom Runs', disc: 'Direct Factory Rate', feats: ['Priority pre-launch Pakistani releases', 'Custom private-label garment bags', 'Commercial invoice & HS code support', 'Dedicated sea / air cargo logistics'] },
            ].map((tier) => (
              <SpotlightCard key={tier.name} className={`rounded-2xl p-8 flex flex-col ${tier.highlight ? 'bg-olive-950/80 border border-olive-400/50 shadow-[0_0_50px_rgba(110,133,71,0.16)]' : 'glass-card'}`}>
                <div className="text-[10px] font-mono uppercase tracking-[0.22em] text-olive-300">{tier.moq}</div>
                <h3 className="font-serif text-3xl text-bone-100 mt-2">{tier.name}</h3>
                <div className="font-mono text-xl text-olive-200 mt-3 pb-5 border-b border-olive-500/20">{tier.disc}</div>
                <ul className="space-y-3 mt-5 text-sm text-bone-300 flex-1">
                  {tier.feats.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-olive-400 mt-2 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <button onClick={() => openInquiry(tier.name)} className={`${tier.highlight ? 'btn-olive' : 'btn-olive-outline'} w-full mt-8 rounded-lg`}>
                  Apply for {tier.name}
                </button>
              </SpotlightCard>
            ))}
          </div>
        </section>

        {/* Export Workflow */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            [Layers, '01 · Select Catalogs', 'Browse live inventory or request PDF decks for Adan Libas, Ramsha, Nureh & more.'],
            [Video, '02 · Video Inspection', 'Review fabric weight, embroidery finish & shades on live WhatsApp video call.'],
            [ShieldCheck, '03 · Proforma & QC', 'Receive GST / Export invoice with transparent weight & air freight calculation.'],
            [PackageCheck, '04 · Global Air Cargo', 'Insured DHL, FedEx & Aramex doorstep tracking directly from Chowk Bazar, Surat.'],
          ].map(([Icon, title, desc]) => (
            <div key={title} className="glass-card rounded-2xl p-6 space-y-3">
              <Icon size={22} className="text-olive-300" />
              <div className="font-serif text-2xl text-bone-100">{title}</div>
              <p className="text-xs text-bone-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </section>
      </main>
      <Footer />
    </div>
  )
}
