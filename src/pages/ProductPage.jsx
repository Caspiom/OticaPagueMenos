import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { MessageCircle, ChevronRight, ArrowLeft } from 'lucide-react'
import { useCatalog, formatPrice, tagClass, whatsappLink } from '../catalog/catalog'
import ColorSwatches from '../catalog/ColorSwatches'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import FloatingWhatsApp from '../components/FloatingWhatsApp'

// Página de um modelo: é o destino do link que vai na mensagem de WhatsApp.
export default function ProductPage() {
  const { id } = useParams()
  const [params, setParams] = useSearchParams()
  const { products, error, loading } = useCatalog()
  const product = products?.find((p) => p.id === id)
  const [photo, setPhoto] = useState(0)

  const colorIndex = Math.max(0, product?.variants.findIndex((v) => v.name === params.get('cor')) ?? 0)
  const variant = product?.variants[colorIndex]

  useEffect(() => setPhoto(0), [id, colorIndex])
  useEffect(() => {
    document.title = product ? `${product.name} | Ótica Pague Menos` : 'Armação | Ótica Pague Menos'
  }, [product])

  const selectColor = (i) => {
    const next = new URLSearchParams(params)
    next.set('cor', product.variants[i].name)
    setParams(next, { replace: true })
  }

  const price = product && formatPrice(product.price)

  return (
    <div className="bg-brand-black text-white overflow-x-hidden min-h-screen">
      <Navbar />
      <main className="pt-32 pb-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1.5 text-white/35 text-xs mb-8 font-medium">
            <Link to="/" className="hover:text-white/60 transition-colors">Home</Link>
            <ChevronRight size={12} />
            <Link to="/catalogo" className="hover:text-white/60 transition-colors">Catálogo</Link>
            <ChevronRight size={12} />
            <span className="text-brand-yellow truncate">{product?.name ?? '...'}</span>
          </div>

          {loading && <div className="aspect-square max-w-md bg-white/5 rounded-3xl animate-pulse" aria-busy="true" />}

          {error && (
            <p className="text-white/50 text-sm py-16 text-center">
              Não foi possível carregar este modelo agora. Tente novamente em instantes.
            </p>
          )}

          {products && !product && (
            <div className="text-center py-20">
              <h1 className="font-display text-2xl font-bold mb-3">Esse modelo não está mais disponível</h1>
              <p className="text-white/45 text-sm mb-8">Ele pode ter saído do catálogo. Veja os outros modelos:</p>
              <Link to="/catalogo" className="btn-primary">
                <ArrowLeft size={16} /> Ver todas as armações
              </Link>
            </div>
          )}

          {product && variant && (
            <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-start">
              <div>
                <div className="relative aspect-square bg-[#F7F7F7] rounded-3xl overflow-hidden">
                  <img
                    src={variant.images[photo] ?? variant.images[0]}
                    alt={`${product.name} - ${variant.name}`}
                    className="w-full h-full object-contain p-6"
                  />
                  {product.tag && (
                    <span className={`absolute top-4 left-4 text-xs font-bold px-3 py-1 rounded-full ${tagClass(product.tag)}`}>
                      {product.tag}
                    </span>
                  )}
                </div>
                {variant.images.length > 1 && (
                  <div className="flex gap-2 mt-3 flex-wrap">
                    {variant.images.map((src, i) => (
                      <button
                        key={src}
                        onClick={() => setPhoto(i)}
                        aria-label={`Foto ${i + 1}`}
                        className={`w-16 h-16 rounded-xl bg-[#F7F7F7] overflow-hidden border-2 ${
                          i === photo ? 'border-brand-yellow' : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={src} alt="" className="w-full h-full object-contain p-1" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-6">
                <div>
                  <span className="text-brand-yellow text-xs font-semibold tracking-wider uppercase">{product.category}</span>
                  <h1 className="font-display text-3xl md:text-4xl font-bold mt-1 leading-tight">{product.name}</h1>
                  {product.description && <p className="text-white/50 text-base mt-3">{product.description}</p>}
                </div>

                <p className={price ? 'text-brand-yellow font-bold text-3xl' : 'text-white/50 text-lg'}>
                  {price ?? 'Consulte o preço'}
                </p>

                {product.variants.length > 1 && (
                  <div className="space-y-2">
                    <p className="text-white/60 text-sm">
                      Cor: <span className="text-white font-semibold">{variant.name}</span>
                    </p>
                    <ColorSwatches variants={product.variants} selected={colorIndex} onSelect={selectColor} size="h-8 w-8" />
                  </div>
                )}

                <div className="flex flex-wrap gap-3 pt-2">
                  <a href={whatsappLink(product, variant)} target="_blank" rel="noopener noreferrer" className="btn-primary text-base px-8 py-4">
                    <MessageCircle size={20} />
                    Quero esta armação
                  </a>
                  <Link to="/catalogo" className="btn-outline text-base px-8 py-4">
                    Ver todas as armações
                  </Link>
                </div>
                <p className="text-white/35 text-xs">Você será levado ao WhatsApp da loja com este modelo já indicado na mensagem.</p>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  )
}
