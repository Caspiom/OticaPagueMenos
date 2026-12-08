// Migra PRODUCTS de src/constants.js para o DynamoDB + S3 (idempotente: ids "legacy-N").
// Uso: AWS_PROFILE=oticapm AWS_REGION=us-east-2 TABLE=... MEDIA_BUCKET=... MEDIA_BASE_URL=... node infra/migrate.mjs [--dry]
import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { createRequire } from 'node:module'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(path.join(root, 'infra/lambda/'))
const { DynamoDBClient } = require('@aws-sdk/client-dynamodb')
const { DynamoDBDocumentClient, PutCommand } = require('@aws-sdk/lib-dynamodb')
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3')

const { TABLE, MEDIA_BUCKET } = process.env
for (const v of ['TABLE', 'MEDIA_BUCKET', 'MEDIA_BASE_URL']) {
  if (!process.env[v]) throw new Error(`defina ${v}`)
}
const dry = process.argv.includes('--dry')

const { PRODUCTS, FEATURED_PRODUCTS } = await import(path.join(root, 'src/constants.js'))
const { clean } = await import(path.join(root, 'infra/lambda/index.mjs'))

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}), { marshallOptions: { removeUndefinedValues: true } })
const s3 = new S3Client({})

const missing = []
let done = 0
for (const p of PRODUCTS) {
  const file = path.join(root, 'public', decodeURI(p.image))
  if (!existsSync(file)) {
    missing.push(`${p.id} ${p.image}`)
    continue
  }
  const key = `imagens/legacy-${p.id}.png`
  const id = `legacy-${p.id}`
  const item = {
    ...clean(
      {
        name: p.name,
        category: p.category,
        description: p.description,
        price: p.price,
        tag: p.tag,
        featured: FEATURED_PRODUCTS.includes(p.id),
        active: true,
        position: p.id,
        variants: [{ name: 'Padrão', hex: null, images: [key] }],
      },
      { id },
    ),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  if (!dry) {
    await s3.send(
      new PutObjectCommand({
        Bucket: MEDIA_BUCKET,
        Key: key,
        Body: await readFile(file),
        ContentType: 'image/png',
        CacheControl: 'public, max-age=31536000, immutable',
      }),
    )
    await db.send(new PutCommand({ TableName: TABLE, Item: item }))
  }
  done++
}
console.log(`${dry ? '[dry] ' : ''}migrados: ${done}/${PRODUCTS.length}`)
if (missing.length) console.log('SEM ARQUIVO:\n' + missing.join('\n'))
