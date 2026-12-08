import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ImagePlus, X } from 'lucide-react'
import { listPromos, createPromo, updatePromo, uploadPhoto, SessionExpired } from './api'
import { mediaUrl } from '../catalog/catalog'
import { inputCls } from './ui'

function Field({ label, hint, children }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold text-white/60">
        {label} {hint && <span className="font-normal text-white/30">{hint}</span>}
      </span>
      {children}
    </label>
  )
}

export default function PromoForm({ onExpired }) {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const fileRef = useRef(null)
  const [loading, setLoading] = useState(editing)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ title: '', text: '', badge: '', image: null, endsAt: '', active: true })

  const fail = (err) => {
    if (err instanceof SessionExpired) return onExpired()
    setError(err.message ?? String(err))
  }

  useEffect(() => {
    if (!editing) return
    listPromos().then((list) => {
      const p = list.find((x) => x.id === id)
      if (!p) {
        setLoading(false)
        return setError('Promoção não encontrada.')
      }
      setForm({ title: p.title, text: p.text ?? '', badge: p.badge ?? '', image: p.image, endsAt: p.endsAt ?? '', active: p.active })
      setLoading(false)
    }, (err) => {
      setLoading(false)
      fail(err)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const set = (changes) => setForm((f) => ({ ...f, ...changes }))

  const pickImage = async (file) => {
    if (!file) return
    setError('')
    setUploading(true)
    try {
      set({ image: await uploadPhoto(file) })
    } catch (err) {
      fail(err)
    } finally {
      setUploading(false)
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const payload = {
        title: form.title.trim(),
        text: form.text.trim(),
        badge: form.badge.trim(),
        image: form.image,
        endsAt: form.endsAt || null,
        active: form.active,
      }
      await (editing ? updatePromo(id, payload) : createPromo(payload))
      navigate('/admin/promocoes')
    } catch (err) {
      fail(err)
      setSaving(false)
    }
  }

  if (loading) return <p className="text-white/50 text-sm">Carregando…</p>

  return (
    <form onSubmit={submit} className="max-w-2xl space-y-5">
      <Link to="/admin/promocoes" className="inline-flex items-center gap-1.5 text-xs text-white/50 hover:text-brand-yellow">
        <ArrowLeft size={14} /> Voltar para as promoções
      </Link>
      <h2 className="font-display text-2xl font-bold">{editing ? 'Editar promoção' : 'Nova promoção'}</h2>

      <Field label="Título">
        <input className={inputCls} value={form.title} onChange={(e) => set({ title: e.target.value })} maxLength={80} placeholder="Ex.: Leve 2 armações, pague 1" required />
      </Field>

      <Field label="Texto" hint="(opcional)">
        <textarea className={`${inputCls} min-h-[110px]`} value={form.text} onChange={(e) => set({ text: e.target.value })} maxLength={400} placeholder="Explique as condições da promoção" />
      </Field>

      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Selo" hint="(opcional, etiqueta na imagem)">
          <input className={inputCls} value={form.badge} onChange={(e) => set({ badge: e.target.value })} maxLength={20} placeholder="Ex.: 30% OFF" />
        </Field>
        <Field label="Válida até" hint="(opcional)">
          <input type="date" className={inputCls} value={form.endsAt} onChange={(e) => set({ endsAt: e.target.value })} />
        </Field>
      </div>
      <p className="text-white/40 text-xs -mt-2">Com data, a promoção sai do site sozinha depois do último dia. Sem data, fica até você ocultar ou excluir.</p>

      <div className="space-y-2">
        <span className="text-xs font-semibold text-white/60">Imagem <span className="font-normal text-white/30">(opcional; formato paisagem fica melhor)</span></span>
        <div className="flex items-start gap-3">
          {form.image ? (
            <div className="relative w-56 aspect-[4/3] rounded-xl overflow-hidden bg-brand-gray">
              <img src={mediaUrl(form.image)} alt="" className="w-full h-full object-cover" />
              <button
                type="button"
                aria-label="Remover imagem"
                onClick={() => set({ image: null })}
                className="absolute top-1.5 right-1.5 bg-brand-black/80 text-white rounded-full p-1 hover:bg-red-500"
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="w-56 aspect-[4/3] rounded-xl border border-dashed border-white/25 text-white/50 hover:text-brand-yellow hover:border-brand-yellow flex flex-col items-center justify-center gap-2 text-xs disabled:animate-pulse"
            >
              <ImagePlus size={22} /> {uploading ? 'Enviando…' : 'Escolher imagem'}
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              pickImage(e.target.files?.[0])
              e.target.value = ''
            }}
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-white/70">
        <input type="checkbox" checked={form.active} onChange={(e) => set({ active: e.target.checked })} /> Publicada no site
      </label>

      {error && <p className="text-red-400 text-sm" role="alert">{error}</p>}

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={saving || uploading} className="btn-primary disabled:opacity-60">
          {saving ? 'Salvando…' : 'Salvar'}
        </button>
        <Link to="/admin/promocoes" className="btn-outline">Cancelar</Link>
      </div>
    </form>
  )
}
