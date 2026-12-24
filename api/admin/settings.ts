import type { VercelRequest, VercelResponse } from '@vercel/node'
import { requireAuth } from '../_lib/auth.js'
import { readCatalog, writeCatalog } from '../_lib/catalog.js'
import { methodNotAllowed, noStore, readJsonBody } from '../_lib/http.js'
import { mergeSiteConfig, type SiteConfig } from '../../src/data/site.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'PUT') {
    methodNotAllowed(res, ['PUT'])
    return
  }

  noStore(res)
  if (!requireAuth(req, res)) return

  try {
    const body = readJsonBody<Partial<SiteConfig> & { siteConfig?: Partial<SiteConfig> }>(req)
    const catalog = await readCatalog()
    catalog.siteConfig = mergeSiteConfig({
      ...catalog.siteConfig,
      ...(body.siteConfig ?? body),
    })
    const saved = await writeCatalog(catalog)
    res.status(200).json({ siteConfig: saved.siteConfig })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudo guardar la configuración.'
    res.status(500).json({ error: message })
  }
}
