import { Link, useParams } from 'react-router-dom'
import { Check, MessageCircle } from 'lucide-react'
import {
  PRODUCTS,
  STORE_INFO,
  SITE_URL,
  formatPrice,
  getProductBySlug,
  whatsappLink,
  whatsappProductLink,
} from '../constants'
import ProductCard from '../components/ProductCard'
import NotFoundPage from './NotFoundPage'
import usePageMeta from '../hooks/usePageMeta'

const benefits = [
  'Exame de vista gratuito na compra',
  'Garantia de 1 ano contra defeitos de fabricação',
  `Retirada no ${STORE_INFO.address}`,
]

function related(product) {
  const same = (p) => p.id !== product.id && p.category === product.category
  const byShape = PRODUCTS.filter((p) => same(p) && p.shape === product.shape)
  const rest = PRODUCTS.filter((p) => same(p) && p.shape !== product.shape)
  return [...byShape, ...rest].slice(0, 4)
}

export default function ProductPage() {
  const { slug } = useParams()
  const product = getProductBySlug(slug)

  usePageMeta({
    title: product ? `${product.name} (${product.ref})` : 'Produto não encontrado',
    description: product
      ? `Armação ${product.shape.toLowerCase()} em ${product.material.toLowerCase()}, linha ${product.category.toLowerCase()}. Ref. ${product.ref}. Veja na Ótica Pague Menos, Shopping Piedade, Salvador.`
      : undefined,
    path: product ? `/catalogo/${product.slug}` : '/catalogo',
    image: product?.image,
  })

  if (!product) return <NotFoundPage />

  const price = formatPrice(product.price)
  const installment = product.price ? formatPrice(product.price / 6) : null
  const specs = [
    ['Referência', product.ref],
    ['Linha', product.category],
    ['Formato', product.shape],
    ['Material', product.material],
    ['Aceita lente', 'Monofocal e multifocal'],
  ]
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.ref,
    image: `${SITE_URL}${product.image}`,
    category: `Armações ${product.category}`,
    material: product.material,
    brand: { '@type': 'Brand', name: STORE_INFO.name },
    ...(product.price && {
      offers: {
        '@type': 'Offer',
        price: product.price,
        priceCurrency: 'BRL',
        availability: 'https://schema.org/InStoreOnly',
      },
    }),
  }

  return (
    <>
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>

      <div className="container-site pt-7">
        <nav aria-label="Trilha" className="text-[13px] text-ink-muted">
          <Link to="/" className="hover:text-ink">
            Início
          </Link>{' '}
          /{' '}
          <Link to="/catalogo" className="hover:text-ink">
            Catálogo
          </Link>{' '}
          /{' '}
          <Link to={`/catalogo?categoria=${product.category.toLowerCase()}`} className="hover:text-ink">
            {product.category}
          </Link>{' '}
          / <span className="text-ink">{product.name}</span>
        </nav>
      </div>

      <section className="container-site flex flex-wrap gap-14 pb-[88px] pt-7">
        <div className="min-w-0 flex-[1_1_520px]">
          <div className="aspect-square overflow-hidden rounded-3xl bg-brand-paper">
            <img
              src={product.image}
              alt={`Armação ${product.name}, vista frontal`}
              width="800"
              height="800"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-6">
          <div className="flex flex-col gap-2.5">
            <span className="text-[13px] uppercase tracking-[0.08em] text-ink-muted">
              Ref. {product.ref} · {product.category}
            </span>
            <h1 className="font-display text-[40px] font-bold leading-[1.1] sm:text-5xl">{product.name}</h1>
            {product.description && (
              <p className="text-base leading-relaxed text-ink-muted">{product.description}</p>
            )}
          </div>

          <div className="border-y border-white/10 py-5">
            {price ? (
              <>
                <p className="text-[32px] font-bold">{price}</p>
                <p className="mt-1 text-[15px] text-ink-muted">
                  ou 6x de {installment} sem juros · só a armação
                </p>
              </>
            ) : (
              <>
                <p className="text-2xl font-bold">Consulte o preço</p>
                <p className="mt-1 text-[15px] text-ink-muted">
                  Respondemos pelo WhatsApp em horário comercial.
                </p>
              </>
            )}
          </div>

          <dl className="grid grid-cols-[140px_minmax(0,1fr)] gap-x-4 gap-y-3 text-[15px]">
            {specs.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-ink-muted">{k}</dt>
                <dd className="m-0">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-col gap-1 rounded-2xl border border-brand-yellow/35 bg-brand-surface px-5 py-[18px]">
            <span className="text-[15px] font-semibold">Monte o óculos completo</span>
            <span className="text-sm leading-normal text-ink-muted">
              Armação + lente monofocal a partir de R$ 299, ou multifocal a partir de R$ 399.
            </span>
          </div>

          <div className="flex flex-col gap-3">
            <a
              href={whatsappProductLink(product)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary h-[54px] text-base"
            >
              <MessageCircle size={18} aria-hidden="true" />
              Consultar este modelo no WhatsApp
            </a>
            <a
              href={whatsappLink(
                `Olá! Quero reservar a armação "${product.name}" (ref. ${product.ref}) para provar na loja.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline h-[54px] text-base"
            >
              Reservar para provar na loja
            </a>
          </div>

          <ul className="flex flex-col gap-2.5 text-sm text-ink-soft">
            {benefits.map((b) => (
              <li key={b} className="flex items-center gap-2.5">
                <Check size={18} className="text-brand-yellow" aria-hidden="true" />
                {b}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-white/[0.06] bg-[#111]">
        <div className="container-site pb-[88px] pt-[72px]">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-2xl font-semibold">Modelos parecidos</h2>
            <Link to="/catalogo" className="link-arrow">
              Ver catálogo →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
            {related(product).map((p) => (
              <ProductCard key={p.id} product={p} compact />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
