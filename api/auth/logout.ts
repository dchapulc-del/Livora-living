import type { VercelRequest, VercelResponse } from '@vercel/node'
import { clearSessionCookie } from '../_lib/auth'
import { methodNotAllowed, noStore } from '../_lib/http'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    methodNotAllowed(res, ['POST'])
    return
  }

  noStore(res)
  res.setHeader('Set-Cookie', clearSessionCookie(req))
  res.status(200).json({ authenticated: false })
}
