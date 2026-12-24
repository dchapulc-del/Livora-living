import type { VercelRequest, VercelResponse } from '@vercel/node'
import { requireAuth, storageConfigured } from '../_lib/auth'
import { readCatalog } from '../_lib/catalog'
import { methodNotAllowed, noStore } from '../_lib/http'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    methodNotAllowed(res, ['GET'])
    return
  }

  noStore(res)
  if (!requireAuth(req, res)) return

  const catalog = await readCatalog()
  res.status(200).json({
    listings: catalog.listings,
    siteConfig: catalog.siteConfig,
    storageConfigured: storageConfigured(),
  })
}
