import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { PRODUCTS, CATEGORIES, SHAPES, whatsappExamLink } from '../constants'
import ProductCard from '../components/ProductCard'
import usePageMeta from '../hooks/usePageMeta'

const normalize = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim()

const PLURAL = { Feminino: 'femininas', Masculino: 'masculinas', Infantil: 'infantis', Unissex: 'unissex' }

const fromParam = (value, options) => options.find((o) => normalize(o) === normalize(value || ''))

export default function CatalogPage() {
  const [params, setParams] = useSearchParams()
  const category = fromParam(params.get('categoria'), CATEGORIES) || 'Todos'
  const shape = fromParam(params.get('formato'), SHAPES) || 'Todos'
  const query = params.get('busca') || ''

  usePageMeta({
    title: category === 'Todos' ? 'Catálogo de armações' : `Armações ${PLURAL[category]}`,
    description: `${PRODUCTS.length} modelos de armações femininas, masculinas e infantis à pronta-entrega no Shopping Piedade, Salvador/BA.`,
    path: '/catalogo',
  })

  const update = (key, value) => {
    const next = new URLSearchParams(params)
    if (!value || value === 'Todos') next.delete(key)
    else next.set(key, key === 'busca' ? value : normalize(value))
    setParams(next, { replace: true })
  }

  const items = useMemo(() => {
    const q = normalize(query)
    return PRODUCTS.filter(
      (p) =>
        (category === 'Todos' || p.category === category) &&
        (shape === 'Todos' || p.shape === shape) &&
        (!q || normalize(`${p.name} ${p.ref}`).includes(q))
    )
  }, [category, shape, query])

  const counts = useMemo(
    () =>
      Object.fromEntries(
        ['Todos', ...CATEGORIES].map((c) => [
          c,
          c === 'Todos' ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === c).length,
        ])
      ),
    []
  )

  return (
    <>
      <section className="container-site pb-10 pt-12">
        <nav aria-label="Trilha" className="mb-6 text-[13px] text-ink-muted">
          <Link to="/" className="hover:text-ink">
            Início
          </Link>{' '}
          / <span className="text-ink">Catálogo</span>
        </nav>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-[620px]">
            <h1 className="mb-3 font-display text-[40px] font-bold leading-tight sm:text-[52px]">
              Catálogo de armações
            </h1>
            <p className="text-[17px] leading-relaxed text-ink-muted">
              {PRODUCTS.length} modelos à pronta-entrega na loja. Experimente pessoalmente ou tire dúvidas
              pelo WhatsApp com a referência do modelo.
            </p>
          </div>
          <label className="flex h-12 flex-[0_1_360px] items-center gap-2.5 rounded-xl border border-white/[0.14] bg-brand-surface px-4 focus-within:border-brand-yellow">
            <Search size={18} className="text-ink-muted" aria-hidden="true" />
            <span className="sr-only">Buscar no catálogo</span>
            <input
              type="search"
              value={query}
              onChange={(e) => update('busca', e.target.value)}
              placeholder="Buscar por nome ou referência"
              className="min-w-0 flex-1 bg-transparent text-[15px] text-ink placeholder:text-ink-muted focus:outline-none"
            />
          </label>
        </div>
      </section>

      <div className="sticky top-[76px] z-30 border-y border-white/[0.08] bg-brand-black/95 backdrop-blur">
        <div className="container-site flex flex-wrap items-center justify-between gap-3 py-3.5">
          <div
            role="group"
            aria-label="Categoria"
            className="-mx-1 flex gap-2 overflow-x-auto px-1 [scrollbar-width:none]"
          >
            {['Todos', ...CATEGORIES].map((c) => {
              const active = c === category
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => update('categoria', c)}
                  aria-pressed={active}
                  className={`h-11 shrink-0 rounded-full border px-[18px] text-sm font-semibold transition-colors ${
                    active
                      ? 'border-brand-yellow bg-brand-yellow text-brand-black'
                      : 'border-white/[0.14] bg-brand-surface text-ink hover:border-white/30'
                  }`}
                >
                  {c} <span className="font-medium opacity-70">{counts[c]}</span>
                </button>
              )
            })}
          </div>
          <label className="flex items-center gap-2.5 text-sm text-ink-muted">
            Formato
            <select
              value={shape}
              onChange={(e) => update('formato', e.target.value)}
              className="h-11 rounded-[10px] border border-white/[0.14] bg-brand-surface px-3 text-sm text-ink"
            >
              <option value="Todos">Todos</option>
              {SHAPES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="container-site pb-24 pt-7">
        <p className="mb-6 text-sm text-ink-muted" aria-live="polite">
          <strong className="text-ink">{items.length}</strong>{' '}
          {items.length === 1 ? 'modelo encontrado' : 'modelos encontrados'}
        </p>

        {items.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-[20px] border border-dashed border-white/20 px-6 py-16 text-center">
            <p className="text-lg font-semibold">Nenhum modelo encontrado</p>
            <button
              type="button"
              onClick={() => setParams({}, { replace: true })}
              className="btn border border-brand-yellow text-brand-yellow"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-[repeat(auto-fill,minmax(240px,1fr))] sm:gap-x-5">
            {items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>

      <section className="bg-brand-yellow text-brand-black">
        <div className="container-site flex flex-wrap items-center justify-between gap-6 py-12">
          <div>
            <h2 className="mb-1.5 font-display text-[28px] font-bold sm:text-[32px]">
              Não sabe qual formato combina com você?
            </h2>
            <p className="text-base">Faça o exame gratuito e receba uma consultoria de estilo na loja.</p>
          </div>
          <a href={whatsappExamLink} target="_blank" rel="noopener noreferrer" className="btn-dark btn-lg">
            Agendar exame gratuito
          </a>
        </div>
      </section>
    </>
  )
}
