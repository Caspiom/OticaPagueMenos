import { Link } from 'react-router-dom'
import { ArrowRight, Check } from 'lucide-react'
import { STORE_INFO, whatsappExamLink, PRODUCTS } from '../constants'

const highlights = ['Exame de vista grátis', 'Até 6x sem juros', 'Garantia de 1 ano na armação']
const heroProduct = PRODUCTS[0]

export default function Hero() {
  return (
    <section className="container-site flex flex-wrap items-center gap-14 pb-20 pt-14 sm:pb-[88px] sm:pt-20">
      <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-7">
        <p className="eyebrow">
          Ótica no Shopping Piedade{STORE_INFO.openSince ? ` desde ${STORE_INFO.openSince}` : ''}
        </p>
        <h1 className="font-display text-[44px] font-bold leading-[1.04] tracking-[-0.01em] sm:text-[68px]">
          Veja o mundo da melhor forma.
        </h1>
        <p className="max-w-[500px] text-lg leading-relaxed text-ink-muted">
          Óculos de grau, solares e lentes de contato com exame de vista gratuito e montagem feita na própria
          loja.
        </p>
        <div className="flex flex-wrap gap-3">
          <a href={whatsappExamLink} target="_blank" rel="noopener noreferrer" className="btn-primary btn-lg">
            Agendar exame gratuito
          </a>
          <Link to="/catalogo" className="btn-outline btn-lg">
            Ver catálogo
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <ul className="mt-2 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/10 pt-6 text-sm text-ink-soft">
          {highlights.map((h) => (
            <li key={h} className="flex items-center gap-2">
              <Check size={18} className="text-brand-yellow" aria-hidden="true" />
              {h}
            </li>
          ))}
        </ul>
      </div>

      <div className="relative min-w-0 flex-[1_1_420px]">
        <Link
          to={`/catalogo/${heroProduct.slug}`}
          className="block aspect-square overflow-hidden rounded-[28px] bg-brand-paper"
        >
          <img
            src={heroProduct.image}
            alt={`Armação ${heroProduct.name}`}
            width="800"
            height="800"
            className="h-full w-full object-cover"
          />
        </Link>
        <div className="pointer-events-none absolute bottom-6 left-6 flex flex-col gap-0.5 rounded-2xl bg-brand-black px-[18px] py-3.5">
          <span className="text-xs text-ink-muted">
            Ref. {heroProduct.ref} · {heroProduct.material}
          </span>
          <span className="text-base font-semibold">{heroProduct.name}</span>
        </div>
      </div>
    </section>
  )
}
