import { Link } from 'react-router-dom'
import { PRODUCTS } from '../constants'
import SectionHeader from './SectionHeader'

const tiles = [
  { name: 'Feminino', image: '/imagens/produtos/pm-f008.webp' },
  { name: 'Masculino', image: '/imagens/produtos/pm-m047.webp' },
  { name: 'Infantil', image: '/imagens/produtos/pm-i080.webp' },
]

const count = (cat) => PRODUCTS.filter((p) => p.category === cat).length

export default function Categories() {
  return (
    <section className="container-site pb-10 pt-24">
      <SectionHeader
        eyebrow="Coleção"
        title="Encontre sua armação"
        action={
          <Link to="/catalogo" className="link-arrow">
            Ver todos os {PRODUCTS.length} modelos →
          </Link>
        }
      />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-5">
        {tiles.map((t) => (
          <Link
            key={t.name}
            to={`/catalogo?categoria=${t.name.toLowerCase()}`}
            className="group block overflow-hidden rounded-[20px] bg-brand-surface"
          >
            <div className="aspect-[4/3] overflow-hidden bg-brand-paper">
              <img
                src={t.image}
                alt=""
                loading="lazy"
                width="800"
                height="600"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
            </div>
            <div className="flex items-center justify-between px-[22px] py-[18px]">
              <span className="text-xl font-semibold">{t.name}</span>
              <span className="text-sm text-ink-muted">{count(t.name)} modelos</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
