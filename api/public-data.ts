import type { VercelRequest, VercelResponse } from '@vercel/node'
import { publicListings, readCatalog } from './_lib/catalog.js'
import { methodNotAllowed, noStore } from './_lib/http.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    methodNotAllowed(res, ['GET'])
    return
  }

  noStore(res)
  const catalog = await readCatalog()
  res.status(200).json({
    listings: publicListings(catalog),
    siteConfig: catalog.siteConfig,
  })
}
