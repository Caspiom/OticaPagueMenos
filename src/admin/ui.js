export const inputCls =
  'w-full bg-brand-gray border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-brand-yellow transition-colors'

// "1.299,90" | "1299.9" | "R$ 250" | "" -> número ou null (vazio = "Consultar"). Lança Error se inválido.
export function parsePrice(text) {
  let t = String(text ?? '').replace(/R\$|\s/g, '')
  if (t === '') return null
  t = t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t
  const n = Number(t)
  if (!Number.isFinite(n) || n < 0 || n > 100000) throw new Error('Preço inválido.')
  return Math.round(n * 100) / 100
}

export const priceToText = (price) => (price == null ? '' : String(price).replace('.', ','))
