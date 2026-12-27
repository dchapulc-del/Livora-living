import type { VercelRequest, VercelResponse } from '@vercel/node'
import {
  authConfigured,
  createSessionToken,
  emailsMatch,
  sessionCookie,
  verifyPassword,
} from '../_lib/auth.js'
import { isInvalidJsonError, methodNotAllowed, noStore, readJsonBody } from '../_lib/http.js'
import { clientIp, rateLimited } from '../_lib/rateLimit.js'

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

  if (rateLimited('login', clientIp(req), 8, 15 * 60_000)) {
    res.status(429).json({ error: 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.' })
    return
  }

  if (!authConfigured() || !process.env.ADMIN_SESSION_SECRET) {
    res.status(503).json({
      error:
        'Falta configurar el acceso del propietario. Define ADMIN_EMAIL, ADMIN_PASSWORD_HASH y ADMIN_SESSION_SECRET en Vercel.',
      authConfigured: false,
    })
    return
  }

  let body: LoginBody
  try {
    body = readJsonBody<LoginBody>(req, 8_192)
  } catch (error) {
    res.status(400).json({ error: isInvalidJsonError(error) ? 'JSON inválido.' : 'No se pudo leer la solicitud.' })
    return
  }

  const email = typeof body.email === 'string' ? body.email.trim() : ''
  const password = typeof body.password === 'string' ? body.password : ''
  const expectedEmail = process.env.ADMIN_EMAIL ?? ''
  const storedHash = process.env.ADMIN_PASSWORD_HASH ?? ''
  const emailOk = emailsMatch(email, expectedEmail)
  const passwordOk = verifyPassword(password || 'invalid-password', storedHash)

  if (!email || !password || !emailOk || !passwordOk) {
    res.status(401).json({ error: 'Correo o contraseña incorrectos.' })
    return
  }

  const token = createSessionToken(expectedEmail.trim())
  res.setHeader('Set-Cookie', sessionCookie(token, req))
  res.status(200).json({ authenticated: true, email: expectedEmail.trim() })
}
