import { Link } from 'react-router-dom'
import { MessageCircle, ChevronDown, ChevronRight, Star, ArrowRight } from 'lucide-react'
import { WHATSAPP_LINK } from '../constants'
import { useCatalog, productPath } from '../catalog/catalog'

const stats = [
  { value: '+20 mil', label: 'Clientes Atendidos' },
  { value: '26 anos', label: 'de Experiência' },
  { value: '8', label: 'Marcas Disponíveis' },
]

export default function Hero() {
  const { products } = useCatalog()
  const featured = (products ?? []).filter((p) => p.featured)
  const [main, ...others] = featured
  const mainVariant = main?.variants[0]
  const mini = others.slice(0, 3)
  const total = products?.length ?? 0

  return (
    <section
      id="inicio"
      className="relative min-h-screen flex items-center overflow-hidden bg-brand-black"
    >
      {/* Background decorative elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 right-0 w-[600px] h-[600px] rounded-full bg-brand-yellow/5 blur-3xl translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-brand-yellow/3 blur-3xl -translate-x-1/2" />
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(#F5C800 1px, transparent 1px), linear-gradient(90deg, #F5C800 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-32 w-full">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          {/* Left — Text Content */}
          <div className="space-y-8">
            {/* Rating badge */}
            <div className="inline-flex items-center gap-2 bg-brand-yellow/10 border border-brand-yellow/20 rounded-full px-4 py-2">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={12} className="text-brand-yellow fill-brand-yellow" />
                ))}
              </div>
              <span className="text-brand-yellow text-xs font-semibold tracking-wide">
                Melhor Ótica de Salvador
              </span>
            </div>

            {/* Headline */}
            <div>
              <p className="section-label mb-3">Ótica Pague Menos</p>
              <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.05] tracking-tight">
                <span className="text-white">Veja o Mundo</span>
                <br />
                <span className="gradient-text">da Melhor</span>
                <br />
                <span className="text-white">Forma.</span>
              </h1>
            </div>

            {/* Subtext */}
            <p className="text-white/60 text-lg leading-relaxed max-w-lg">
              Óculos de grau, solares e lentes de contato das melhores marcas nacionais e
              internacionais. Qualidade premium com o melhor preço de Salvador.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-4">
              <Link to="/catalogo" className="btn-primary text-base px-8 py-4">
                Ver todas as armações
                <ArrowRight size={20} />
              </Link>
              <a
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline text-base px-8 py-4"
              >
                <MessageCircle size={20} />
                Falar no WhatsApp
              </a>
            </div>

            {/* Stats */}
            <div className="flex gap-8 pt-4 border-t border-white/10">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <p className="font-display text-3xl font-bold text-brand-yellow">{stat.value}</p>
                  <p className="text-white/50 text-xs mt-1 leading-tight">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right — Product Visual */}
          <div className="relative flex justify-center items-center">
            {/* Decorative circles */}
            <div className="absolute w-80 h-80 lg:w-[480px] lg:h-[480px] rounded-full border border-brand-yellow/10" />
            <div className="absolute w-60 h-60 lg:w-96 lg:h-96 rounded-full border border-brand-yellow/15" />

            {/* Floating accent dots */}
            <div className="absolute top-8 right-8 lg:top-12 lg:right-12 w-4 h-4 rounded-full bg-brand-yellow animate-ping-slow" />
            <div className="absolute bottom-12 left-8 w-3 h-3 rounded-full bg-brand-yellow/50" />
            <div className="absolute top-1/2 left-4 w-2 h-2 rounded-full bg-brand-yellow/30" />

            {/* Main product image */}
            <div className="relative animate-float z-10">
              <div className="absolute inset-0 bg-brand-yellow/20 rounded-full blur-3xl scale-75" />
              <img
                src={mainVariant?.images[0] ?? '/imagens/swappy-20260327_114625.png'}
                alt={main ? `${main.name}, Ótica Pague Menos` : 'Armação, Ótica Pague Menos'}
                className="relative w-72 h-72 lg:w-[420px] lg:h-[420px] object-contain drop-shadow-2xl"
              />
            </div>

            {/* Product badge */}
            {main && (
              <Link
                to={productPath(main, mainVariant)}
                className="absolute top-4 right-0 lg:top-8 lg:right-4 z-20 bg-brand-gray/90 backdrop-blur-sm border border-brand-yellow/20 hover:border-brand-yellow/60 transition-colors rounded-2xl px-4 py-3 text-left"
              >
                <p className="text-brand-yellow text-xs font-semibold">Em destaque</p>
                <p className="text-white text-sm font-bold mt-0.5">{main.name}</p>
                <p className="text-white/50 text-xs inline-flex items-center gap-1">
                  Ver armação <ChevronRight size={12} />
                </p>
              </Link>
            )}
          </div>

          {/* Mini catálogo: porta de entrada para as armações (ocupa as duas colunas) */}
          {mini.length > 0 && (
            <div className="lg:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 pt-4">
              {mini.map((p) => (
                <Link
                  key={p.id}
                  to={productPath(p, p.variants[0])}
                  className="group bg-white rounded-2xl aspect-[4/3] overflow-hidden relative"
                >
                  <img
                    src={p.variants[0].images[0]}
                    alt={p.name}
                    loading="lazy"
                    className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute bottom-0 inset-x-0 bg-brand-black/80 text-white text-[11px] font-semibold px-3 py-1.5 truncate">
                    {p.name}
                  </span>
                </Link>
              ))}
              <Link
                to="/catalogo"
                className="bg-brand-yellow text-brand-black rounded-2xl aspect-[4/3] flex flex-col items-center justify-center text-center p-3 hover:bg-yellow-400 transition-colors"
              >
                <span className="font-display text-3xl font-bold leading-none">{total ? `+${total}` : 'Veja'}</span>
                <span className="text-xs font-bold mt-1">modelos no catálogo</span>
                <span className="text-[11px] font-semibold mt-2 inline-flex items-center gap-1">
                  Ver todas <ArrowRight size={12} />
                </span>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/30 animate-bounce">
        <span className="text-xs tracking-widest uppercase">Role</span>
        <ChevronDown size={18} />
      </div>
    </section>
  )
}
