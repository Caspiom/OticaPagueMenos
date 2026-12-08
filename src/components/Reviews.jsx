import { Star } from 'lucide-react'
import { GOOGLE_REVIEWS } from '../constants'
import SectionHeader from './SectionHeader'

export default function Reviews() {
  const { url, rating, total, reviews } = GOOGLE_REVIEWS
  const title =
    rating && total
      ? `${rating.toLocaleString('pt-BR')} de 5 · ${total} avaliações`
      : 'O que dizem nossos clientes'

  return (
    <section id="avaliacoes" className="container-site py-24">
      <SectionHeader
        eyebrow="Avaliações no Google"
        title={title}
        action={
          <a href={url} target="_blank" rel="noopener noreferrer" className="link-arrow">
            Ver todas no Google →
          </a>
        }
      />
      {reviews.length > 0 ? (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-5">
          {reviews.map((r) => (
            <figure
              key={r.author}
              className="m-0 flex flex-col gap-[18px] rounded-[20px] border border-white/[0.08] bg-brand-surface p-7"
            >
              <span className="flex gap-1 text-brand-yellow" aria-label="5 estrelas">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={15} className="fill-brand-yellow" aria-hidden="true" />
                ))}
              </span>
              <blockquote className="m-0 text-base leading-relaxed text-ink-soft">{r.text}</blockquote>
              <figcaption className="text-sm text-ink-muted">{r.author} · Google</figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-[20px] border border-white/[0.08] bg-brand-surface p-8">
          <p className="max-w-[560px] text-base leading-relaxed text-ink-soft">
            Já comprou com a gente? Sua opinião ajuda outras pessoas a escolherem a ótica certa.
          </p>
          <a href={url} target="_blank" rel="noopener noreferrer" className="btn-outline">
            Ler e deixar avaliação
          </a>
        </div>
      )}
    </section>
  )
}
