import { useEffect, useState } from 'react'
import { CONFIG } from '../config'
import { WHATSAPP_NUMBER } from '../constants'

// Itens por página no catálogo público.
export const PAGE_SIZE = 24

// Endereço oficial: o link vai dentro da mensagem de WhatsApp, então não pode ser localhost/preview.
export const SITE_URL = 'https://www.oticaspaguemenos.com.br'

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

// Cor só aparece quando o cliente realmente tem opções (ou a cor não é o "Padrão" da migração).
const hasColorChoice = (product, variant) =>
  Boolean(variant) && (product.variants.length > 1 || variant.name !== 'Padrão')

const slugify = (s) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// /armacao/<id>/<nome-legivel>?cor=Azul  (o id é o que vale; o nome é só para quem lê o link)
export function productPath(product, variant) {
  const cor = hasColorChoice(product, variant) ? `?cor=${encodeURIComponent(variant.name)}` : ''
  return `/armacao/${encodeURIComponent(product.id)}/${slugify(product.name)}${cor}`
}

export const productUrl = (product, variant) => SITE_URL + productPath(product, variant)

// A mensagem leva o nome, a cor e o link da página do modelo (foto + cor exata) para o vendedor.
export function whatsappLink(product, variant) {
  const color = hasColorChoice(product, variant) ? `\nCor: ${variant.name}` : ''
  const msg =
    `Olá! Vi no site e tenho interesse nesta armação:\n\n` +
    `*${product.name}*${color}\n` +
    `${productUrl(product, variant)}\n\n` +
    `Pode me dar mais informações?`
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
    .then((data) => ({ products: data.products, promotions: data.promotions ?? [] }))
    .catch((err) => {
      cache = undefined // permite tentar de novo na próxima montagem
      throw err
    })
  return cache
}

export function useCatalog() {
  const [state, setState] = useState({ products: null, promotions: [], error: false })
  useEffect(() => {
    let alive = true
    loadCatalog().then(
      ({ products, promotions }) => alive && setState({ products, promotions, error: false }),
      () => alive && setState({ products: null, promotions: [], error: true }),
    )
    return () => {
      alive = false
    }
  }, [])
  // O catalog.json fica em cache; promoção com validade vencida some aqui mesmo sem novo upload.
  const today = new Date().toLocaleDateString('en-CA')
  const promotions = state.promotions.filter((p) => !p.endsAt || p.endsAt >= today)
  return { ...state, promotions, loading: !state.products && !state.error }
}

export const formatDate = (iso) => iso.split('-').reverse().join('/')

export function promoWhatsappLink(promo) {
  const msg = `Olá! Vi a promoção "${promo.title}" no site e quero saber mais. Ainda está valendo?`
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`
}
