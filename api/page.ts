import type { VercelRequest, VercelResponse } from '@vercel/node'
import { methodNotAllowed } from './_lib/http.js'
import {
  buildRobotsTxt,
  buildSitemapXml,
  injectMeta,
  loadIndexHtml,
  requestOrigin,
  requestPath,
  resolvePageMeta,
} from './_lib/seo.js'

function sendBody(req: VercelRequest, res: VercelResponse, body: string) {
  if (req.method === 'HEAD') {
    res.end()
    return
  }
  res.send(body)
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    methodNotAllowed(res, ['GET', 'HEAD'])
    return
  }

  const origin = requestOrigin(req)
  const pathname = requestPath(req)

  try {
    if (pathname === '/robots.txt') {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8')
      res.setHeader('Cache-Control', 'public, max-age=300')
      res.status(200)
      sendBody(req, res, buildRobotsTxt(origin))
      return
    }

    if (pathname === '/sitemap.xml') {
      const body = await buildSitemapXml(origin)
      res.setHeader('Content-Type', 'application/xml; charset=utf-8')
      res.setHeader('Cache-Control', 'public, max-age=300')
      res.status(200)
      sendBody(req, res, body)
      return
    }

    const [html, meta] = await Promise.all([loadIndexHtml(origin), resolvePageMeta(pathname, origin)])
    const body = injectMeta(html, meta, origin)
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate')
    res.status(meta.status)
    sendBody(req, res, body)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudo renderizar la página.'
    res.status(500).json({ error: message })
  }
}
