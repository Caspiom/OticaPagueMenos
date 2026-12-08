import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff, Star, Pencil, Trash2, Plus, Search } from 'lucide-react'
import { listProducts, updateProduct, deleteProduct, SessionExpired } from './api'
import { mediaUrl, CATEGORIES } from '../catalog/catalog'
import { inputCls, parsePrice, priceToText } from './ui'

function PriceCell({ product, onSave }) {
  const [text, setText] = useState(priceToText(product.price))
  useEffect(() => setText(priceToText(product.price)), [product.price])

  const commit = () => {
    if (text === priceToText(product.price)) return
    onSave(text, () => setText(priceToText(product.price)))
  }
  return (
    <div className="relative w-32">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 text-sm">R$</span>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        inputMode="decimal"
        placeholder="Consultar"
        aria-label={`Preço de ${product.name}`}
        className={`${inputCls} pl-9 py-2`}
      />
    </div>
  )
}

export default function ProductList({ onExpired }) {
  const [products, setProducts] = useState(null)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('Todos')
  const [busy, setBusy] = useState(() => new Set())

  const fail = (err) => {
    if (err instanceof SessionExpired) return onExpired()
    setToast(err.message)
  }

  useEffect(() => {
    listProducts().then(setProducts, (err) => (err instanceof SessionExpired ? onExpired() : setError(err.message)))
  }, [onExpired])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 4000)
    return () => clearTimeout(t)
  }, [toast])

  const replace = (item) => setProducts((list) => list.map((p) => (p.id === item.id ? item : p)))

  const patch = async (product, changes, revert) => {
    setBusy((s) => new Set(s).add(product.id))
    try {
      replace(await updateProduct(product.id, changes))
      setToast('Salvo.')
    } catch (err) {
      revert?.()
      fail(err)
    } finally {
      setBusy((s) => {
        const n = new Set(s)
        n.delete(product.id)
        return n
      })
    }
  }

  const savePrice = (product) => (text, revert) => {
    let price
    try {
      price = parsePrice(text)
    } catch (err) {
      revert()
      return setToast(err.message)
    }
    patch(product, { price }, revert)
  }

  const remove = async (product) => {
    if (!window.confirm(`Excluir "${product.name}"?\n\nIsso apaga também as fotos e não dá para desfazer.`)) return
    try {
      await deleteProduct(product.id)
      setProducts((list) => list.filter((p) => p.id !== product.id))
      setToast('Óculos excluído.')
    } catch (err) {
      fail(err)
    }
  }

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase()
    return (products ?? []).filter(
      (p) => (cat === 'Todos' || p.category === cat) && (!term || p.name.toLowerCase().includes(term)),
    )
  }, [products, q, cat])

  if (error) return <p className="text-red-400 text-sm">{error}</p>
  if (!products) return <p className="text-white/50 text-sm">Carregando…</p>

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar pelo nome" className={`${inputCls} pl-9`} />
        </div>
        <select value={cat} onChange={(e) => setCat(e.target.value)} className={`${inputCls} sm:w-44`} aria-label="Categoria">
          {['Todos', ...CATEGORIES].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <Link to="novo" className="btn-primary justify-center">
          <Plus size={16} /> Novo óculos
        </Link>
      </div>

      <p className="text-white/60 text-xs mb-3">
        {shown.length} de {products.length} óculos. O preço vazio aparece como “Consultar” no site. Mudanças aparecem no site em cerca de 1 minuto.
      </p>

      <ul className="space-y-2">
        {shown.map((p) => {
          const thumb = p.variants[0]?.images[0]
          const working = busy.has(p.id)
          return (
            <li
              key={p.id}
              className={`flex flex-wrap items-center gap-3 bg-brand-dark border border-white/[0.07] rounded-xl p-3 ${
                p.active ? '' : 'opacity-50'
              } ${working ? 'animate-pulse' : ''}`}
            >
              <div className="w-16 h-16 rounded-lg bg-[#F7F7F7] overflow-hidden flex-shrink-0">
                {thumb && <img src={mediaUrl(thumb)} alt="" loading="lazy" className="w-full h-full object-contain p-1" />}
              </div>
              <div className="min-w-0 flex-1 basis-40">
                <p className="text-white font-semibold text-sm truncate">{p.name}</p>
                <p className="text-white/60 text-xs">
                  {p.category} · {p.variants.length} cor{p.variants.length > 1 ? 'es' : ''}
                  {p.tag ? ` · ${p.tag}` : ''}
                  {!p.active ? ' · oculto' : ''}
                </p>
              </div>
              <PriceCell product={p} onSave={savePrice(p)} />
              <div className="flex items-center gap-1">
                <button
                  onClick={() => patch(p, { featured: !p.featured })}
                  title={p.featured ? 'Tirar dos destaques' : 'Mostrar nos destaques da página inicial'}
                  aria-label="Destaque"
                  className={`p-2 rounded-lg hover:bg-white/10 ${p.featured ? 'text-brand-yellow' : 'text-white/40'}`}
                >
                  <Star size={17} fill={p.featured ? 'currentColor' : 'none'} />
                </button>
                <button
                  onClick={() => patch(p, { active: !p.active })}
                  title={p.active ? 'Ocultar do site' : 'Mostrar no site'}
                  aria-label={p.active ? 'Ocultar do site' : 'Mostrar no site'}
                  className="p-2 rounded-lg hover:bg-white/10 text-white/60"
                >
                  {p.active ? <Eye size={17} /> : <EyeOff size={17} />}
                </button>
                <Link to={p.id} title="Editar" aria-label="Editar" className="p-2 rounded-lg hover:bg-white/10 text-white/60">
                  <Pencil size={17} />
                </Link>
                <button onClick={() => remove(p)} title="Excluir" aria-label="Excluir" className="p-2 rounded-lg hover:bg-red-500/20 text-red-400/80">
                  <Trash2 size={17} />
                </button>
              </div>
            </li>
          )
        })}
        {shown.length === 0 && <li className="text-white/40 text-sm py-10 text-center">Nenhum óculos encontrado.</li>}
      </ul>

      {toast && (
        <div role="status" className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white text-brand-black text-sm font-semibold px-4 py-2.5 rounded-full shadow-2xl z-50">
          {toast}
        </div>
      )}
    </div>
  )
}
