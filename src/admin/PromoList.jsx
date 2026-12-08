import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff, Pencil, Trash2, Plus, Clock } from 'lucide-react'
import { listPromos, updatePromo, deletePromo, SessionExpired } from './api'
import { mediaUrl, formatDate } from '../catalog/catalog'

const today = () => new Date().toLocaleDateString('en-CA')

export default function PromoList({ onExpired }) {
  const [promos, setPromos] = useState(null)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')

  const fail = (err) => (err instanceof SessionExpired ? onExpired() : setToast(err.message))

  useEffect(() => {
    listPromos().then(setPromos, (err) => (err instanceof SessionExpired ? onExpired() : setError(err.message)))
  }, [onExpired])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 4000)
    return () => clearTimeout(t)
  }, [toast])

  const toggle = async (p) => {
    try {
      const saved = await updatePromo(p.id, { active: !p.active })
      setPromos((list) => list.map((x) => (x.id === saved.id ? saved : x)))
      setToast(saved.active ? 'Promoção publicada no site.' : 'Promoção ocultada do site.')
    } catch (err) {
      fail(err)
    }
  }

  const remove = async (p) => {
    if (!window.confirm(`Excluir a promoção "${p.title}"?\n\nIsso apaga também a imagem e não dá para desfazer.`)) return
    try {
      await deletePromo(p.id)
      setPromos((list) => list.filter((x) => x.id !== p.id))
      setToast('Promoção excluída.')
    } catch (err) {
      fail(err)
    }
  }

  if (error) return <p className="text-red-400 text-sm">{error}</p>
  if (!promos) return <p className="text-white/50 text-sm">Carregando…</p>

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="font-display text-2xl font-bold">Promoções</h2>
          <p className="text-white/60 text-xs mt-1">
            Elas aparecem numa seção “Promoções” da página inicial. Sem nenhuma promoção ativa, a seção some do site.
          </p>
        </div>
        <Link to="/admin/promocoes/nova" className="btn-primary flex-shrink-0">
          <Plus size={16} /> Nova promoção
        </Link>
      </div>

      {promos.length === 0 ? (
        <div className="border border-dashed border-white/15 rounded-2xl py-16 text-center">
          <p className="text-white/70 text-sm mb-1">Nenhuma promoção cadastrada.</p>
          <p className="text-white/40 text-xs">O site está sem a seção de promoções no momento.</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {promos.map((p) => {
            const expired = p.endsAt && p.endsAt < today()
            const live = p.active && !expired
            return (
              <li
                key={p.id}
                className={`flex flex-wrap items-center gap-3 bg-brand-dark border border-white/[0.07] rounded-xl p-3 ${live ? '' : 'opacity-60'}`}
              >
                <div className="w-24 h-16 rounded-lg bg-brand-gray overflow-hidden flex-shrink-0">
                  {p.image && <img src={mediaUrl(p.image)} alt="" loading="lazy" className="w-full h-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1 basis-48">
                  <p className="text-white font-semibold text-sm truncate">
                    {p.title}
                    {p.badge && <span className="ml-2 text-[10px] bg-red-500 text-white px-2 py-0.5 rounded-full align-middle">{p.badge}</span>}
                  </p>
                  <p className="text-white/60 text-xs mt-0.5 flex items-center gap-1.5">
                    <span className={live ? 'text-green-400' : 'text-white/50'}>
                      {expired ? 'Vencida' : p.active ? 'No site' : 'Oculta'}
                    </span>
                    {p.endsAt && (
                      <span className="inline-flex items-center gap-1">
                        · <Clock size={11} /> até {formatDate(p.endsAt)}
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => toggle(p)}
                    title={p.active ? 'Ocultar do site' : 'Publicar no site'}
                    aria-label={p.active ? 'Ocultar do site' : 'Publicar no site'}
                    className="p-2 rounded-lg hover:bg-white/10 text-white/60"
                  >
                    {p.active ? <Eye size={17} /> : <EyeOff size={17} />}
                  </button>
                  <Link to={`/admin/promocoes/${p.id}`} title="Editar" aria-label="Editar" className="p-2 rounded-lg hover:bg-white/10 text-white/60">
                    <Pencil size={17} />
                  </Link>
                  <button onClick={() => remove(p)} title="Excluir" aria-label="Excluir" className="p-2 rounded-lg hover:bg-red-500/20 text-red-400/80">
                    <Trash2 size={17} />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {toast && (
        <div role="status" className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white text-brand-black text-sm font-semibold px-4 py-2.5 rounded-full shadow-2xl z-50">
          {toast}
        </div>
      )}
    </div>
  )
}
