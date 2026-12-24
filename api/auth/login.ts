import type { VercelRequest, VercelResponse } from '@vercel/node'
import {
  authConfigured,
  createSessionToken,
  emailsMatch,
  sessionCookie,
  verifyPassword,
} from '../_lib/auth.js'
import { methodNotAllowed, noStore, readJsonBody } from '../_lib/http.js'

type LoginBody = {
  email?: string
  password?: string
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    methodNotAllowed(res, ['POST'])
    return
  }

  noStore(res)

  if (!authConfigured() || !process.env.ADMIN_SESSION_SECRET) {
    res.status(503).json({
      error:
        'Falta configurar el acceso del propietario. Define ADMIN_EMAIL, ADMIN_PASSWORD_HASH y ADMIN_SESSION_SECRET en Vercel.',
      authConfigured: false,
    })
    return
  }

  const body = readJsonBody<LoginBody>(req)
  const email = body.email?.trim() ?? ''
  const password = body.password ?? ''
  const expectedEmail = process.env.ADMIN_EMAIL ?? ''
  const storedHash = process.env.ADMIN_PASSWORD_HASH ?? ''

  if (!email || !password || !emailsMatch(email, expectedEmail) || !verifyPassword(password, storedHash)) {
    res.status(401).json({ error: 'Correo o contraseña incorrectos.' })
    return
  }

  const token = createSessionToken(expectedEmail.trim())
  res.setHeader('Set-Cookie', sessionCookie(token, req))
  res.status(200).json({ authenticated: true, email: expectedEmail.trim() })
}
