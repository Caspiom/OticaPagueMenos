import Hero from '../components/Hero'
import Offers from '../components/Offers'
import Categories from '../components/Categories'
import FeaturedProducts from '../components/FeaturedProducts'
import HowItWorks from '../components/HowItWorks'
import Reviews from '../components/Reviews'
import Location from '../components/Location'
import usePageMeta from '../hooks/usePageMeta'

export default function HomePage() {
  usePageMeta({
    description:
      'Óculos de grau, solares e lentes de contato no Shopping Piedade, Salvador/BA. Exame de vista gratuito e parcelamento em até 6x sem juros.',
    path: '/',
  })
  return (
    <>
      <Hero />
      <Offers />
      <Categories />
      <FeaturedProducts />
      <HowItWorks />
      <Reviews />
      <Location />
    </>
  )
}
