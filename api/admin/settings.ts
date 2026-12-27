import type { VercelRequest, VercelResponse } from '@vercel/node'
import { requireAuth } from '../_lib/auth.js'
import { readCatalog, writeCatalog } from '../_lib/catalog.js'
import { methodNotAllowed, noStore, readJsonBody } from '../_lib/http.js'
import { mergeSiteConfig, type SiteConfig } from '../../src/data/site.js'
import { ga4MeasurementIdError, metaPixelIdError } from '../../src/lib/analyticsIds.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'PUT') {
    methodNotAllowed(res, ['PUT'])
    return
  }

  noStore(res)
  if (!requireAuth(req, res)) return

  try {
    const body = readJsonBody<Partial<SiteConfig> & { siteConfig?: Partial<SiteConfig> }>(req)
    const incoming = body.siteConfig ?? body
    const ga4Error = ga4MeasurementIdError(incoming.ga4MeasurementId)
    const pixelError = metaPixelIdError(incoming.metaPixelId)
    if (ga4Error || pixelError) {
      res.status(400).json({ error: ga4Error || pixelError })
      return
    }
    const catalog = await readCatalog()
    catalog.siteConfig = mergeSiteConfig({
      ...catalog.siteConfig,
      ...incoming,
    })
    const saved = await writeCatalog(catalog)
    res.status(200).json({ siteConfig: saved.siteConfig })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudo guardar la configuración.'
    res.status(500).json({ error: message })
  }
}
