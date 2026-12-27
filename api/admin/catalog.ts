import type { VercelRequest, VercelResponse } from '@vercel/node'
import { requireAuth, storageConfigured } from '../_lib/auth.js'
import { emailAlertsConfigured, readCatalog } from '../_lib/catalog.js'
import { methodNotAllowed, noStore } from '../_lib/http.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    methodNotAllowed(res, ['GET'])
    return
  }

  noStore(res)
  if (!requireAuth(req, res)) return

  try {
    const catalog = await readCatalog()
    res.status(200).json({
      listings: catalog.listings,
      siteConfig: catalog.siteConfig,
      storageConfigured: storageConfigured(),
      emailAlertsConfigured: emailAlertsConfigured(),
    })
  } catch {
    res.status(500).json({ error: 'No se pudo leer el catálogo.' })
  }
}
