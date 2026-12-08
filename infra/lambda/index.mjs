import { randomUUID } from 'node:crypto'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import {
  DynamoDBDocumentClient,
  ScanCommand,
  GetCommand,
  PutCommand,
  DeleteCommand,
} from '@aws-sdk/lib-dynamodb'
import { S3Client, PutObjectCommand, DeleteObjectsCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

const { TABLE, MEDIA_BUCKET, MEDIA_BASE_URL, ADMIN_GROUP } = process.env

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}), {
  marshallOptions: { removeUndefinedValues: true },
})
const s3 = new S3Client({})

export const CATEGORIES = ['Feminino', 'Masculino', 'Infantil', 'Unissex']
export const TAGS = ['Destaque', 'Novo', 'Promoção']
const IMAGE_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
const MAX_UPLOAD_BYTES = 3 * 1024 * 1024
const IMAGE_KEY = /^imagens\/[A-Za-z0-9._-]{1,80}\.(jpg|png|webp)$/

class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

const json = (status, body) => ({
  statusCode: status,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
})

// ───────── validação ─────────
export function clean(input, existing = {}) {
  const d = { ...existing, ...input }

  const name = typeof d.name === 'string' ? d.name.trim() : ''
  if (!name || name.length > 120) throw new HttpError(400, 'Nome obrigatório (até 120 caracteres).')

  if (!CATEGORIES.includes(d.category)) throw new HttpError(400, 'Categoria inválida.')

  const description = typeof d.description === 'string' ? d.description.trim() : ''
  if (description.length > 300) throw new HttpError(400, 'Descrição longa demais (máx. 300).')

  let price = null
  if (d.price !== null && d.price !== undefined && d.price !== '') {
    price = Number(d.price)
    if (!Number.isFinite(price) || price < 0 || price > 100000) {
      throw new HttpError(400, 'Preço inválido.')
    }
    price = Math.round(price * 100) / 100
  }

  const tag = d.tag === null || d.tag === undefined || d.tag === '' ? null : d.tag
  if (tag !== null && !TAGS.includes(tag)) throw new HttpError(400, 'Tag inválida.')

  const position = Number.isFinite(Number(d.position)) ? Math.trunc(Number(d.position)) : 0

  if (!Array.isArray(d.variants) || d.variants.length < 1 || d.variants.length > 12) {
    throw new HttpError(400, 'Informe de 1 a 12 cores.')
  }
  const variants = d.variants.map((v) => {
    const vname = typeof v?.name === 'string' ? v.name.trim() : ''
    if (!vname || vname.length > 40) throw new HttpError(400, 'Nome da cor obrigatório (até 40).')
    const hex = v.hex ? String(v.hex) : null
    if (hex !== null && !/^#[0-9a-fA-F]{6}$/.test(hex)) throw new HttpError(400, 'Cor (hex) inválida.')
    if (!Array.isArray(v.images) || v.images.length < 1 || v.images.length > 8) {
      throw new HttpError(400, `A cor "${vname}" precisa de 1 a 8 fotos.`)
    }
    for (const k of v.images) {
      if (typeof k !== 'string' || !IMAGE_KEY.test(k)) throw new HttpError(400, 'Foto inválida.')
    }
    return { name: vname, hex, images: v.images }
  })

  return {
    id: existing.id,
    name,
    category: d.category,
    description,
    price,
    tag,
    featured: Boolean(d.featured),
    active: d.active === undefined ? true : Boolean(d.active),
    position,
    variants,
  }
}

const imageKeys = (item) =>
  isPromo(item) ? (item.image ? [item.image] : []) : (item?.variants ?? []).flatMap((v) => v.images)

// ───────── promoções ─────────
// Ficam na mesma tabela dos óculos, com id "promo-<uuid>" (id de óculos nunca começa assim).
const PROMO_PREFIX = 'promo-'
const isPromo = (item) => typeof item?.id === 'string' && item.id.startsWith(PROMO_PREFIX)
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
// Hoje em Salvador (a promoção vale até o fim do dia de `endsAt`).
const todayBahia = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bahia' })

export function cleanPromo(input, existing = {}) {
  const d = { ...existing, ...input }
  const str = (v) => (typeof v === 'string' ? v.trim() : '')

  const title = str(d.title)
  if (!title || title.length > 80) throw new HttpError(400, 'Título obrigatório (até 80 caracteres).')
  const text = str(d.text)
  if (text.length > 400) throw new HttpError(400, 'Texto longo demais (máx. 400).')
  const badge = str(d.badge)
  if (badge.length > 20) throw new HttpError(400, 'Selo longo demais (máx. 20 caracteres).')

  const image = d.image ? String(d.image) : null
  if (image !== null && !IMAGE_KEY.test(image)) throw new HttpError(400, 'Imagem inválida.')

  const endsAt = d.endsAt ? String(d.endsAt) : null
  if (endsAt !== null) {
    const t = Date.parse(`${endsAt}T00:00:00Z`)
    if (!DATE_RE.test(endsAt) || Number.isNaN(t) || new Date(t).toISOString().slice(0, 10) !== endsAt) {
      throw new HttpError(400, 'Data de validade inválida.')
    }
  }

  return {
    id: existing.id,
    title,
    text,
    badge,
    image,
    endsAt,
    active: d.active === undefined ? true : Boolean(d.active),
  }
}

// ───────── catalog.json público ─────────
async function scanAll() {
  const items = []
  let ExclusiveStartKey
  do {
    const r = await db.send(new ScanCommand({ TableName: TABLE, ConsistentRead: true, ExclusiveStartKey }))
    items.push(...(r.Items ?? []))
    ExclusiveStartKey = r.LastEvaluatedKey
  } while (ExclusiveStartKey)
  return items.filter((i) => !isPromo(i)).sort((a, b) => a.position - b.position || a.name.localeCompare(b.name))
}

async function scanPromos() {
  const items = []
  let ExclusiveStartKey
  do {
    const r = await db.send(new ScanCommand({ TableName: TABLE, ConsistentRead: true, ExclusiveStartKey }))
    items.push(...(r.Items ?? []))
    ExclusiveStartKey = r.LastEvaluatedKey
  } while (ExclusiveStartKey)
  // Mais novas primeiro.
  return items.filter(isPromo).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
}

export async function rebuildCatalog() {
  const [items, promoItems] = await Promise.all([scanAll(), scanPromos()])
  const today = todayBahia()
  const promotions = promoItems
    .filter((p) => p.active && (!p.endsAt || p.endsAt >= today))
    .map((p) => ({
      id: p.id,
      title: p.title,
      text: p.text,
      badge: p.badge,
      image: p.image ? `${MEDIA_BASE_URL}/${encodeURI(p.image)}` : null,
      endsAt: p.endsAt,
    }))
  const products = items
    .filter((p) => p.active)
    .map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      description: p.description,
      price: p.price,
      tag: p.tag,
      featured: p.featured,
      variants: p.variants.map((v) => ({
        name: v.name,
        hex: v.hex,
        images: v.images.map((k) => `${MEDIA_BASE_URL}/${encodeURI(k)}`),
      })),
    }))
  await s3.send(
    new PutObjectCommand({
      Bucket: MEDIA_BUCKET,
      Key: 'catalog.json',
      Body: JSON.stringify({ updatedAt: new Date().toISOString(), products, promotions }),
      ContentType: 'application/json',
      CacheControl: 'public, max-age=60',
    }),
  )
  return products.length
}

async function deleteImages(keys) {
  const valid = [...new Set(keys)].filter((k) => IMAGE_KEY.test(k))
  if (!valid.length) return
  await s3.send(
    new DeleteObjectsCommand({
      Bucket: MEDIA_BUCKET,
      Delete: { Objects: valid.map((Key) => ({ Key })), Quiet: true },
    }),
  )
}

// ───────── rotas ─────────
async function listProducts() {
  return json(200, { products: await scanAll() })
}

async function createProduct(body) {
  const items = await scanAll()
  // Novos óculos entram no topo do catálogo (posição menor que todas as existentes).
  const nextPosition = items.reduce((m, p) => Math.min(m, p.position), 1) - 1
  const now = new Date().toISOString()
  const item = {
    ...clean({ position: nextPosition, ...body }, { id: randomUUID() }),
    createdAt: now,
    updatedAt: now,
  }
  await db.send(new PutCommand({ TableName: TABLE, Item: item }))
  await rebuildCatalog()
  return json(201, item)
}

async function updateProduct(id, body) {
  const { Item: existing } = await db.send(new GetCommand({ TableName: TABLE, Key: { id }, ConsistentRead: true }))
  if (!existing || isPromo(existing)) throw new HttpError(404, 'Produto não encontrado.')
  const item = {
    ...clean(body, existing),
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  }
  await db.send(new PutCommand({ TableName: TABLE, Item: item }))
  await rebuildCatalog()
  const kept = new Set(imageKeys(item))
  await deleteImages(imageKeys(existing).filter((k) => !kept.has(k)))
  return json(200, item)
}

async function deleteProduct(id) {
  if (id.startsWith(PROMO_PREFIX)) throw new HttpError(404, 'Produto não encontrado.')
  const { Attributes } = await db.send(
    new DeleteCommand({ TableName: TABLE, Key: { id }, ReturnValues: 'ALL_OLD' }),
  )
  if (!Attributes) throw new HttpError(404, 'Produto não encontrado.')
  await rebuildCatalog()
  await deleteImages(imageKeys(Attributes))
  return json(200, { deleted: id })
}

async function listPromos() {
  return json(200, { promos: await scanPromos() })
}

async function createPromo(body) {
  const now = new Date().toISOString()
  const item = { ...cleanPromo(body, { id: PROMO_PREFIX + randomUUID() }), createdAt: now, updatedAt: now }
  await db.send(new PutCommand({ TableName: TABLE, Item: item }))
  await rebuildCatalog()
  return json(201, item)
}

async function updatePromo(id, body) {
  const { Item: existing } = await db.send(new GetCommand({ TableName: TABLE, Key: { id }, ConsistentRead: true }))
  if (!existing || !isPromo(existing)) throw new HttpError(404, 'Promoção não encontrada.')
  const item = { ...cleanPromo(body, existing), createdAt: existing.createdAt, updatedAt: new Date().toISOString() }
  await db.send(new PutCommand({ TableName: TABLE, Item: item }))
  await rebuildCatalog()
  const kept = new Set(imageKeys(item))
  await deleteImages(imageKeys(existing).filter((k) => !kept.has(k)))
  return json(200, item)
}

async function deletePromo(id) {
  if (!id.startsWith(PROMO_PREFIX)) throw new HttpError(404, 'Promoção não encontrada.')
  const { Attributes } = await db.send(new DeleteCommand({ TableName: TABLE, Key: { id }, ReturnValues: 'ALL_OLD' }))
  if (!Attributes) throw new HttpError(404, 'Promoção não encontrada.')
  await rebuildCatalog()
  await deleteImages(imageKeys(Attributes))
  return json(200, { deleted: id })
}

async function createUpload(body) {
  const ext = IMAGE_TYPES[body?.contentType]
  const size = Number(body?.size)
  if (!ext) throw new HttpError(400, 'Use JPG, PNG ou WebP.')
  if (!Number.isInteger(size) || size < 1 || size > MAX_UPLOAD_BYTES) {
    throw new HttpError(400, 'Foto grande demais (máx. 3 MB).')
  }
  const key = `imagens/${randomUUID()}.${ext}`
  const uploadUrl = await getSignedUrl(
    s3,
    new PutObjectCommand({
      Bucket: MEDIA_BUCKET,
      Key: key,
      ContentType: body.contentType,
      ContentLength: size,
      CacheControl: 'public, max-age=31536000, immutable',
    }),
    { expiresIn: 300 },
  )
  return json(200, { key, uploadUrl, url: `${MEDIA_BASE_URL}/${key}` })
}

function assertAdmin(event) {
  const raw = event.requestContext?.authorizer?.jwt?.claims?.['cognito:groups']
  const groups = Array.isArray(raw) ? raw : String(raw ?? '').replace(/[[\]]/g, '').split(/[\s,]+/)
  if (!groups.includes(ADMIN_GROUP)) throw new HttpError(403, 'Sem permissão.')
}

function parseBody(event) {
  if (!event.body) return {}
  try {
    const text = event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString() : event.body
    return JSON.parse(text)
  } catch {
    throw new HttpError(400, 'JSON inválido.')
  }
}

export async function handler(event) {
  // Invocação direta (migração/manutenção): reconstrói o catalog.json.
  if (event.action === 'rebuild') return { products: await rebuildCatalog() }

  try {
    assertAdmin(event)
    const id = event.pathParameters?.id
    switch (event.routeKey) {
      case 'GET /products':
        return await listProducts()
      case 'POST /products':
        return await createProduct(parseBody(event))
      case 'PATCH /products/{id}':
        return await updateProduct(id, parseBody(event))
      case 'DELETE /products/{id}':
        return await deleteProduct(id)
      case 'GET /promos':
        return await listPromos()
      case 'POST /promos':
        return await createPromo(parseBody(event))
      case 'PATCH /promos/{id}':
        return await updatePromo(id, parseBody(event))
      case 'DELETE /promos/{id}':
        return await deletePromo(id)
      case 'POST /uploads':
        return await createUpload(parseBody(event))
      default:
        throw new HttpError(404, 'Rota não encontrada.')
    }
  } catch (err) {
    if (err instanceof HttpError) return json(err.status, { error: err.message })
    console.error(err)
    return json(500, { error: 'Erro interno.' })
  }
}
