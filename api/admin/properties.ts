import type { VercelRequest, VercelResponse } from '@vercel/node'
import { requireAuth } from '../_lib/auth.js'
import {
  normalizeProperty,
  readCatalog,
  uniqueSlug,
  writeCatalog,
  type CatalogProperty,
} from '../_lib/catalog.js'
import { isInvalidJsonError, methodNotAllowed, noStore, readJsonBody } from '../_lib/http.js'

type PropertyBody = Partial<CatalogProperty> & {
  slug?: string
}

function querySlug(req: VercelRequest): string {
  const value = req.query.slug
  if (Array.isArray(value)) return value[0] ?? ''
  return value ?? ''
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  noStore(res)

  if (req.method !== 'POST' && req.method !== 'PUT' && req.method !== 'DELETE') {
    methodNotAllowed(res, ['POST', 'PUT', 'DELETE'])
    return
  }

  if (!requireAuth(req, res)) return

  try {
    const catalog = await readCatalog()

    if (req.method === 'POST') {
      const body = readJsonBody<PropertyBody>(req)
      const property = normalizeProperty(body)
      property.slug = uniqueSlug(body.slug || property.title, catalog.listings)
      if (!property.title.trim()) {
        res.status(400).json({ error: 'El título de la propiedad es obligatorio.' })
        return
      }
      catalog.listings = [...catalog.listings, property]
      const saved = await writeCatalog(catalog)
      res.status(201).json({ property, listings: saved.listings })
      return
    }

    if (req.method === 'PUT') {
      const body = readJsonBody<PropertyBody>(req)
      const slug = (body.slug || querySlug(req)).trim()
      const index = catalog.listings.findIndex((item) => item.slug === slug)
      if (index === -1) {
        res.status(404).json({ error: 'No encontramos esa propiedad.' })
        return
      }
      const current = catalog.listings[index]
      const property = normalizeProperty({
        ...current,
        ...body,
        slug: current.slug,
        images: body.images ?? current.images,
      })
      catalog.listings[index] = property
      const saved = await writeCatalog(catalog)
      res.status(200).json({ property, listings: saved.listings })
      return
    }

    const body = readJsonBody<PropertyBody>(req)
    const slug = (body.slug || querySlug(req)).trim()
    const next = catalog.listings.filter((item) => item.slug !== slug)
    if (next.length === catalog.listings.length) {
      res.status(404).json({ error: 'No encontramos esa propiedad.' })
      return
    }
    catalog.listings = next
    const saved = await writeCatalog(catalog)
    res.status(200).json({ listings: saved.listings })
  } catch (error) {
    if (isInvalidJsonError(error)) {
      res.status(400).json({ error: 'JSON inválido.' })
      return
    }
    res.status(500).json({ error: 'No se pudo guardar el catálogo.' })
  }
}
