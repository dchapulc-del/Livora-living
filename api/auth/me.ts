import type { VercelRequest, VercelResponse } from '@vercel/node'
import { authConfigured, getSession, storageConfigured } from '../_lib/auth'
import { methodNotAllowed, noStore } from '../_lib/http'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    methodNotAllowed(res, ['GET'])
    return
  }

  noStore(res)
  const session = getSession(req)
  res.status(200).json({
    authenticated: Boolean(session),
    email: session?.email ?? null,
    storageConfigured: storageConfigured(),
    authConfigured: authConfigured(),
  })
}
