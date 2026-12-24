import type { VercelRequest, VercelResponse } from '@vercel/node'
import { methodNotAllowed } from './_lib/http.js'
import { buildRobotsTxt, requestOrigin } from './_lib/seo.js'

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    methodNotAllowed(res, ['GET', 'HEAD'])
    return
  }

  const body = buildRobotsTxt(requestOrigin(req))
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=300')
  res.status(200)
  if (req.method === 'HEAD') {
    res.end()
    return
  }
  res.send(body)
}
