import { useEffect, useState } from 'react'
import { CONFIG } from '../config'
import { WHATSAPP_NUMBER } from '../constants'

export const CATEGORIES = ['Feminino', 'Masculino', 'Infantil', 'Unissex']
export const TAGS = ['Destaque', 'Novo', 'Promoção']

const TAG_CLASSES = {
  Destaque: 'bg-brand-yellow text-brand-black',
  Novo: 'bg-green-500 text-white',
  Promoção: 'bg-red-500 text-white',
}
export const tagClass = (tag) => TAG_CLASSES[tag] || 'bg-brand-yellow text-brand-black'

export const formatPrice = (price) =>
  price == null
    ? null
    : price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

// Só para o painel: a API de admin devolve chaves; o catalog.json público já traz URLs completas.
export const mediaUrl = (key) => `${CONFIG.mediaUrl}/${encodeURI(key)}`

// Cor só entra na mensagem quando o cliente realmente escolheu entre opções.
export function whatsappLink(product, variant) {
  const hasChoice = product.variants.length > 1 || (variant && variant.name !== 'Padrão')
  const color = hasChoice && variant ? ` na cor ${variant.name}` : ''
  const msg = `Olá! Vi no site e tenho interesse na armação "${product.name}"${color}. Pode me dar mais informações?`
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`
}

// catalog.json público (S3 + CloudFront), buscado uma vez e compartilhado entre os componentes.
let cache
function loadCatalog() {
  cache ??= fetch(`${CONFIG.mediaUrl}/catalog.json`)
    .then((r) => {
      if (!r.ok) throw new Error(`catalog.json: ${r.status}`)
      return r.json()
    })
    .then((data) => data.products)
    .catch((err) => {
      cache = undefined // permite tentar de novo na próxima montagem
      throw err
    })
  return cache
}

export function useCatalog() {
  const [state, setState] = useState({ products: null, error: false })
  useEffect(() => {
    let alive = true
    loadCatalog().then(
      (products) => alive && setState({ products, error: false }),
      () => alive && setState({ products: null, error: true }),
    )
    return () => {
      alive = false
    }
  }, [])
  return { ...state, loading: !state.products && !state.error }
}
