import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ImagePlus, Plus, X } from 'lucide-react'
import { listProducts, createProduct, updateProduct, uploadPhoto, SessionExpired } from './api'
import { mediaUrl, CATEGORIES, TAGS } from '../catalog/catalog'
import { inputCls, parsePrice, priceToText } from './ui'

const MAX_COLORS = 12
const MAX_PHOTOS = 8

let seq = 0
const newVariant = (v = {}) => ({ _id: ++seq, name: '', hex: '#111111', images: [], ...v })

function Label({ text, hint, children }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold text-white/60">
        {text} {hint && <span className="font-normal text-white/30">{hint}</span>}
      </span>
      {children}
    </label>
  )
}

function VariantEditor({ variant, index, canRemove, onChange, onRemove, onError }) {
  const fileRef = useRef(null)
  const [uploading, setUploading] = useState(0)

  const addFiles = async (files) => {
    const room = MAX_PHOTOS - variant.images.length
    const picked = [...files].slice(0, room)
    if (files.length > room) onError(`No máximo ${MAX_PHOTOS} fotos por cor.`)
    const keys = []
    setUploading(picked.length)
    for (const file of picked) {
      try {
        keys.push(await uploadPhoto(file))
      } catch (err) {
        onError(err)
      }
      setUploading((n) => n - 1)
    }
    if (keys.length) onChange({ images: [...variant.images, ...keys] })
  }

  return (
    <div className="bg-brand-dark border border-white/10 rounded-xl p-4 space-y-3">
      <div className="flex items-end gap-3">
        <div className="flex-1">
          <Label text={`Cor ${index + 1}`}>
            <input
              className={inputCls}
              value={variant.name}
              onChange={(e) => onChange({ name: e.target.value })}
              placeholder="Ex.: Preto, Tartaruga, Azul"
              maxLength={40}
              required
            />
          </Label>
        </div>
        <div className="flex items-center gap-2 pb-1">
          {variant.hex ? (
            <>
              <input
                type="color"
                value={variant.hex}
                onChange={(e) => onChange({ hex: e.target.value })}
                title="Cor da bolinha no site"
                className="h-9 w-9 rounded-full bg-transparent border border-white/20 cursor-pointer"
              />
              <button type="button" onClick={() => onChange({ hex: null })} className="text-[11px] text-white/40 hover:text-white/70">
                tirar bolinha
              </button>
            </>
          ) : (
            <button type="button" onClick={() => onChange({ hex: '#111111' })} className="text-[11px] text-brand-yellow">
              + bolinha de cor
            </button>
          )}
          {canRemove && (
            <button type="button" onClick={onRemove} aria-label="Remover cor" title="Remover esta cor" className="p-2 rounded-lg text-red-400/80 hover:bg-red-500/20">
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {variant.images.map((key, i) => (
          <div key={key} className="relative w-20 h-20 rounded-lg bg-[#F7F7F7] overflow-hidden">
            <img src={mediaUrl(key)} alt="" className="w-full h-full object-contain p-1" />
            {i === 0 && (
              <span title="Foto de capa: é a que aparece no catálogo" className="absolute bottom-0 inset-x-0 bg-brand-black/80 text-brand-yellow text-[10px] text-center font-bold py-0.5">CAPA</span>
            )}
            <button
              type="button"
              aria-label="Remover foto"
              onClick={() => onChange({ images: variant.images.filter((k) => k !== key) })}
              className="absolute top-0.5 right-0.5 bg-brand-black/80 text-white rounded-full p-0.5 hover:bg-red-500"
            >
              <X size={12} />
            </button>
          </div>
        ))}
        {Array.from({ length: uploading }, (_, i) => (
          <div key={`u${i}`} className="w-20 h-20 rounded-lg bg-white/5 animate-pulse" />
        ))}
        {variant.images.length + uploading < MAX_PHOTOS && (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-20 h-20 rounded-lg border border-dashed border-white/25 text-white/50 hover:text-brand-yellow hover:border-brand-yellow flex flex-col items-center justify-center gap-1 text-[10px]"
          >
            <ImagePlus size={18} /> Foto
          </button>
        )}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            addFiles(e.target.files)
            e.target.value = ''
          }}
        />
      </div>
    </div>
  )
}

export default function ProductForm({ onExpired }) {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const [loading, setLoading] = useState(editing)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '',
    category: CATEGORIES[0],
    description: '',
    price: '',
    tag: '',
    featured: false,
    active: true,
    variants: [newVariant()],
  })

  const fail = (err) => {
    if (err instanceof SessionExpired) return onExpired()
    setError(err.message ?? String(err))
  }

  useEffect(() => {
    if (!editing) return
    listProducts().then((list) => {
      const p = list.find((x) => x.id === id)
      if (!p) return setError('Óculos não encontrado.')
      setForm({
        name: p.name,
        category: p.category,
        description: p.description ?? '',
        price: priceToText(p.price),
        tag: p.tag ?? '',
        featured: p.featured,
        active: p.active,
        variants: p.variants.map((v) => newVariant(v)),
      })
      setLoading(false)
    }, fail)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const set = (changes) => setForm((f) => ({ ...f, ...changes }))
  const setVariant = (i, changes) =>
    setForm((f) => ({ ...f, variants: f.variants.map((v, j) => (j === i ? { ...v, ...changes } : v)) }))

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      if (form.variants.some((v) => v.images.length === 0)) throw new Error('Cada cor precisa de pelo menos uma foto.')
      const payload = {
        name: form.name.trim(),
        category: form.category,
        description: form.description.trim(),
        price: parsePrice(form.price),
        tag: form.tag || null,
        featured: form.featured,
        active: form.active,
        variants: form.variants.map(({ name, hex, images }) => ({ name: name.trim(), hex, images })),
      }
      setSaving(true)
      await (editing ? updateProduct(id, payload) : createProduct(payload))
      navigate('/admin')
    } catch (err) {
      fail(err)
      setSaving(false)
    }
  }

  if (loading) return error ? <p className="text-red-400 text-sm">{error}</p> : <p className="text-white/50 text-sm">Carregando…</p>

  return (
    <form onSubmit={submit} className="max-w-2xl space-y-5">
      <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs text-white/50 hover:text-brand-yellow">
        <ArrowLeft size={14} /> Voltar para a lista
      </Link>
      <h2 className="font-display text-2xl font-bold">{editing ? 'Editar óculos' : 'Novo óculos'}</h2>

      <Label text="Nome">
        <input className={inputCls} value={form.name} onChange={(e) => set({ name: e.target.value })} maxLength={120} required />
      </Label>

      <div className="grid sm:grid-cols-2 gap-4">
        <Label text="Categoria">
          <select className={inputCls} value={form.category} onChange={(e) => set({ category: e.target.value })}>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Label>
        <Label text="Preço" hint="(deixe vazio para mostrar “Consultar”)">
          <input className={inputCls} value={form.price} onChange={(e) => set({ price: e.target.value })} inputMode="decimal" placeholder="Ex.: 249,90" />
        </Label>
      </div>

      <Label text="Descrição" hint="(opcional)">
        <input className={inputCls} value={form.description} onChange={(e) => set({ description: e.target.value })} maxLength={300} />
      </Label>

      <div className="grid sm:grid-cols-2 gap-4">
        <Label text="Selo" hint="(etiqueta no canto da foto)">
          <select className={inputCls} value={form.tag} onChange={(e) => set({ tag: e.target.value })}>
            <option value="">Nenhum</option>
            {TAGS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Label>
        <div className="flex flex-col justify-end gap-2 pb-2 text-sm text-white/70">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.featured} onChange={(e) => set({ featured: e.target.checked })} /> Mostrar nos destaques da página inicial
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={form.active} onChange={(e) => set({ active: e.target.checked })} /> Visível no site
          </label>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-white/80">Cores e fotos</h3>
        {form.variants.map((v, i) => (
          <VariantEditor
            key={v._id}
            variant={v}
            index={i}
            canRemove={form.variants.length > 1}
            onChange={(changes) => setVariant(i, changes)}
            onRemove={() => set({ variants: form.variants.filter((_, j) => j !== i) })}
            onError={fail}
          />
        ))}
        {form.variants.length < MAX_COLORS && (
          <button type="button" onClick={() => set({ variants: [...form.variants, newVariant()] })} className="inline-flex items-center gap-1.5 text-sm text-brand-yellow hover:underline">
            <Plus size={15} /> Adicionar outra cor
          </button>
        )}
      </div>

      {error && <p className="text-red-400 text-sm" role="alert">{error}</p>}

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
          {saving ? 'Salvando…' : 'Salvar'}
        </button>
        <Link to="/admin" className="btn-outline">Cancelar</Link>
      </div>
    </form>
  )
}
