import { PRODUCTS, FEATURED_PRODUCTS } from '../constants'
import ProductCard from './ProductCard'

const featured = PRODUCTS.filter((p) => FEATURED_PRODUCTS.includes(p.id))

export default function FeaturedProducts() {
  return (
    <section className="container-site pb-24 pt-14">
      <h2 className="mb-7 text-2xl font-semibold">Destaques da loja</h2>
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        {featured.map((p) => (
          <ProductCard key={p.id} product={p} compact />
        ))}
      </div>
    </section>
  )
}
