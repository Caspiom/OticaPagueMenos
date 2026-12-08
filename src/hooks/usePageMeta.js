import { useEffect } from 'react'
import { SITE_URL } from '../constants'

const DEFAULT_TITLE = 'Ótica Pague Menos | Óculos e exame de vista no Shopping Piedade'

function setMeta(selector, attr, value) {
  const el = document.head.querySelector(selector)
  if (el && value) el.setAttribute(attr, value)
}

/** Atualiza título, descrição, canonical e Open Graph de cada página. */
export default function usePageMeta({ title, description, path = '/', image }) {
  useEffect(() => {
    const fullTitle = title ? `${title} | Ótica Pague Menos` : DEFAULT_TITLE
    const url = `${SITE_URL}${path}`
    document.title = fullTitle
    setMeta('meta[name="description"]', 'content', description)
    setMeta('link[rel="canonical"]', 'href', url)
    setMeta('meta[property="og:title"]', 'content', fullTitle)
    setMeta('meta[property="og:description"]', 'content', description)
    setMeta('meta[property="og:url"]', 'content', url)
    setMeta(
      'meta[property="og:image"]',
      'content',
      image ? `${SITE_URL}${image}` : `${SITE_URL}/og-image.jpg`
    )
  }, [title, description, path, image])
}
