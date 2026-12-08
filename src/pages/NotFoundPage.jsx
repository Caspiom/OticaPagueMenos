import { Link } from 'react-router-dom'
import usePageMeta from '../hooks/usePageMeta'

export default function NotFoundPage() {
  usePageMeta({ title: 'Página não encontrada', description: 'A página que você procura não existe.' })
  return (
    <section className="container-site flex flex-col items-start gap-6 py-32">
      <p className="eyebrow">Erro 404</p>
      <h1 className="font-display text-5xl font-bold">Página não encontrada</h1>
      <p className="max-w-md text-lg text-ink-muted">O endereço pode ter mudado. Que tal ver o catálogo?</p>
      <div className="flex flex-wrap gap-3">
        <Link to="/catalogo" className="btn-primary">
          Ver catálogo
        </Link>
        <Link to="/" className="btn-outline">
          Página inicial
        </Link>
      </div>
    </section>
  )
}
