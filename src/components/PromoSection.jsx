import { useEffect } from 'react'
import { MessageCircle, Clock } from 'lucide-react'
import { useCatalog, promoWhatsappLink, formatDate } from '../catalog/catalog'

// Só aparece quando há promoção ativa: sem promoção cadastrada, a seção não existe no site.
export default function PromoSection() {
  const { promotions } = useCatalog()
  const has = promotions.length > 0

  // O link /#promocoes chega antes da seção existir (ela depende do catalog.json): rola depois de montar.
  useEffect(() => {
    if (has && window.location.hash === '#promocoes') {
      document.getElementById('promocoes')?.scrollIntoView()
    }
  }, [has])

  if (!has) return null

  return (
    <section id="promocoes" className="py-20 bg-brand-dark border-b border-white/5 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <p className="section-label mb-3">Aproveite</p>
          <h2 className="section-title">Promoções</h2>
        </div>

        <div
          className={`grid gap-6 ${
            promotions.length === 1 ? 'max-w-xl mx-auto' : 'sm:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {promotions.map((p) => (
            <article key={p.id} className="bg-brand-gray rounded-2xl overflow-hidden border border-white/[0.06] flex flex-col">
              {p.image && (
                <div className="relative aspect-[4/3] bg-brand-black">
                  <img src={p.image} alt={p.title} loading="lazy" className="w-full h-full object-cover" />
                  {p.badge && (
                    <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                      {p.badge}
                    </span>
                  )}
                </div>
              )}
              <div className="p-5 flex flex-col flex-1 gap-3">
                {!p.image && p.badge && (
                  <span className="self-start bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">{p.badge}</span>
                )}
                <h3 className="text-white font-bold text-lg leading-snug">{p.title}</h3>
                {p.text && <p className="text-white/55 text-sm leading-relaxed whitespace-pre-line">{p.text}</p>}
                <div className="mt-auto pt-3 flex items-center justify-between gap-3 flex-wrap">
                  {p.endsAt ? (
                    <span className="inline-flex items-center gap-1.5 text-xs text-brand-yellow/90">
                      <Clock size={13} /> Válida até {formatDate(p.endsAt)}
                    </span>
                  ) : (
                    <span />
                  )}
                  <a href={promoWhatsappLink(p)} target="_blank" rel="noopener noreferrer" className="btn-primary text-sm px-5 py-2.5">
                    <MessageCircle size={16} />
                    Quero aproveitar
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
