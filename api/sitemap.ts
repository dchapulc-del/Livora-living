import type { VercelRequest, VercelResponse } from '@vercel/node'
import { methodNotAllowed } from './_lib/http.js'
import { buildSitemapXml, requestOrigin } from './_lib/seo.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    methodNotAllowed(res, ['GET', 'HEAD'])
    return
  }

  try {
    const body = await buildSitemapXml(requestOrigin(req))
    res.setHeader('Content-Type', 'application/xml; charset=utf-8')
    res.setHeader('Cache-Control', 'public, max-age=300')
    res.status(200)
    if (req.method === 'HEAD') {
      res.end()
      return
    }
    res.send(body)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudo generar el sitemap.'
    res.status(500).json({ error: message })
  }
}
