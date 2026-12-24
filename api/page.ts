import type { VercelRequest, VercelResponse } from '@vercel/node'
import { methodNotAllowed } from './_lib/http.js'
import { injectMeta, loadIndexHtml, requestOrigin, requestPath, resolvePageMeta } from './_lib/seo.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    methodNotAllowed(res, ['GET', 'HEAD'])
    return
  }

  const origin = requestOrigin(req)
  const pathname = requestPath(req)

  try {
    const [html, meta] = await Promise.all([loadIndexHtml(origin), resolvePageMeta(pathname, origin)])
    const body = injectMeta(html, meta, origin)
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate')
    res.status(meta.status)
    if (req.method === 'HEAD') {
      res.end()
      return
    }
    res.send(body)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudo renderizar la página.'
    res.status(500).json({ error: message })
  }
}
