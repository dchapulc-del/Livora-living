import type { VercelRequest, VercelResponse } from '@vercel/node'
import { handlePublicAnalyticsEvent } from './_lib/analyticsHttp.js'
import { publicListings, readCatalog } from './_lib/catalog.js'
import { methodNotAllowed, noStore } from './_lib/http.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  noStore(res)

  if (req.method === 'POST') {
    await handlePublicAnalyticsEvent(req, res)
    return
  }

  if (req.method !== 'GET') {
    methodNotAllowed(res, ['GET', 'POST'])
    return
  }

  const catalog = await readCatalog()
  res.status(200).json({
    listings: publicListings(catalog),
    siteConfig: catalog.siteConfig,
  })
}
