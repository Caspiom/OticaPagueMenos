import { Link } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import { formatPrice, whatsappProductLink } from '../constants'

/** Card de produto. `compact` esconde o botão de WhatsApp (usado na home e em "parecidos"). */
export default function ProductCard({ product, compact = false }) {
  const price = formatPrice(product.price)
  return (
    <article className="flex flex-col gap-3.5">
      <Link
        to={`/catalogo/${product.slug}`}
        className="group relative block aspect-square overflow-hidden rounded-[18px] bg-brand-paper"
      >
        <img
          src={product.image}
          alt={`Armação ${product.name}`}
          loading="lazy"
          width="800"
          height="800"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        {product.tag && (
          <span className="absolute left-3 top-3 rounded-full bg-brand-black px-2.5 py-1 text-xs font-semibold text-brand-yellow">
            {product.tag}
          </span>
        )}
      </Link>
      <div className="flex flex-col gap-1">
        <span className="text-xs uppercase tracking-[0.06em] text-ink-muted">
          {product.ref} · {product.category}
        </span>
        <Link
          to={`/catalogo/${product.slug}`}
          className="text-[17px] font-semibold text-ink hover:text-brand-yellow"
        >
          {product.name}
        </Link>
        <span className="text-sm text-ink-muted">
          {product.shape} · {product.material}
        </span>
        {compact && price && <span className="text-[15px] font-semibold text-brand-yellow">{price}</span>}
      </div>
      {!compact && (
        <a
          href={whatsappProductLink(product)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-outline h-11 text-sm"
        >
          <MessageCircle size={16} aria-hidden="true" />
          <span className="sm:hidden">Consultar</span>
          <span className="hidden sm:inline">Consultar no WhatsApp</span>
        </a>
      )}
    </article>
  )
}
