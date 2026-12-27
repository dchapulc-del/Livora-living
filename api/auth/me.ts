import type { VercelRequest, VercelResponse } from '@vercel/node'
import { authConfigured, getSession, storageConfigured } from '../_lib/auth.js'
import { methodNotAllowed, noStore } from '../_lib/http.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    methodNotAllowed(res, ['GET'])
    return
  }

  noStore(res)
  try {
    const session = getSession(req)
    res.status(200).json({
      authenticated: Boolean(session),
      email: session?.email ?? null,
      storageConfigured: storageConfigured(),
      authConfigured: authConfigured(),
    })
  } catch {
    res.status(200).json({
      authenticated: false,
      email: null,
      storageConfigured: storageConfigured(),
      authConfigured: authConfigured(),
    })
  }
}
