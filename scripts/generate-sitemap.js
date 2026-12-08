// Gera public/sitemap.xml a partir do catálogo. Roda antes de cada build.
import { writeFileSync } from 'node:fs'
import { PRODUCTS, SITE_URL } from '../src/constants.js'

const today = new Date().toISOString().slice(0, 10)
const urls = ['/', '/catalogo', ...PRODUCTS.map((p) => `/catalogo/${p.slug}`)]

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE_URL}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`

writeFileSync(new URL('../public/sitemap.xml', import.meta.url), xml)
console.log(`sitemap.xml: ${urls.length} URLs`)
