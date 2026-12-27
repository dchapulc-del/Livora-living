import crypto from 'node:crypto'
import type { VercelRequest, VercelResponse } from '@vercel/node'

export const SESSION_COOKIE = 'livora_admin_session'
export const SESSION_MAX_AGE = 604800

export type AdminSession = {
  email: string
  exp: number
}

type CookieRequest = {
  headers: {
    cookie?: string | string[]
    host?: string | string[]
    'x-forwarded-proto'?: string | string[]
  }
}

function headerValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? ''
  return value ?? ''
}

function sessionSecret(): string {
  return process.env.ADMIN_SESSION_SECRET ?? ''
}

function parseCookies(header: string): Record<string, string> {
  const cookies: Record<string, string> = {}
  for (const part of header.split(';')) {
    const index = part.indexOf('=')
    if (index === -1) continue
    const key = part.slice(0, index).trim()
    const value = part.slice(index + 1).trim()
    if (!key) continue
    try {
      cookies[key] = decodeURIComponent(value)
    } catch {
      cookies[key] = value
    }
  }
  return cookies
}

function sign(payload: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(payload).digest('base64url')
}

function safeEqual(left: string, right: string): boolean {
  const a = Buffer.from(left)
  const b = Buffer.from(right)
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

function shouldUseSecureCookie(req: CookieRequest): boolean {
  const proto = headerValue(req.headers['x-forwarded-proto']).split(',')[0]?.trim()
  if (proto === 'https') return true
  const host = headerValue(req.headers.host)
  const local = host.startsWith('localhost') || host.startsWith('127.0.0.1')
  return !local
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':')
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false
  const saltHex = parts[1] ?? ''
  const hashHex = parts[2] ?? ''
  if (!/^[0-9a-f]+$/i.test(saltHex) || !/^[0-9a-f]+$/i.test(hashHex)) return false

  try {
    const expected = Buffer.from(hashHex, 'hex')
    const actual = crypto.scryptSync(password, Buffer.from(saltHex, 'hex'), 64)
    if (expected.length !== actual.length) return false
    return crypto.timingSafeEqual(expected, actual)
  } catch {
    return false
  }
}

export function createSessionToken(email: string): string {
  const secret = sessionSecret()
  if (!secret) {
    throw new Error('ADMIN_SESSION_SECRET no está configurado.')
  }
  const payload = Buffer.from(
    JSON.stringify({
      email,
      exp: Date.now() + SESSION_MAX_AGE * 1000,
    } satisfies AdminSession),
  ).toString('base64url')
  return `${payload}.${sign(payload, secret)}`
}

export function readSessionToken(token: string | undefined): AdminSession | null {
  const secret = sessionSecret()
  if (!token || !secret) return null
  const [payload, signature] = token.split('.')
  if (!payload || !signature) return null
  const expected = sign(payload, secret)
  if (!safeEqual(signature, expected)) return null

  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as AdminSession
    if (!session?.email || typeof session.exp !== 'number') return null
    if (session.exp < Date.now()) return null
    return session
  } catch {
    return null
  }
}

export function getSession(req: VercelRequest | CookieRequest): AdminSession | null {
  try {
    const cookies = parseCookies(headerValue(req.headers.cookie))
    return readSessionToken(cookies[SESSION_COOKIE])
  } catch {
    return null
  }
}

export function isAuthenticated(req: VercelRequest | CookieRequest): boolean {
  return getSession(req) !== null
}

export function sessionCookie(token: string, req: CookieRequest): string {
  const secure = shouldUseSecureCookie(req) ? '; Secure' : ''
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly${secure}; SameSite=Lax; Path=/; Max-Age=${SESSION_MAX_AGE}`
}

export function clearSessionCookie(req: CookieRequest): string {
  const secure = shouldUseSecureCookie(req) ? '; Secure' : ''
  return `${SESSION_COOKIE}=; HttpOnly${secure}; SameSite=Lax; Path=/; Max-Age=0`
}

export function requireAuth(req: VercelRequest, res: VercelResponse): AdminSession | null {
  const session = getSession(req)
  if (!session) {
    res.status(401).json({ error: 'Inicia sesión para continuar.' })
    return null
  }
  return session
}

export function authConfigured(): boolean {
  return Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD_HASH)
}

export function storageConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN)
}

export function emailsMatch(input: string, expected: string): boolean {
  const left = Buffer.from(input.trim().toLowerCase())
  const right = Buffer.from(expected.trim().toLowerCase())
  if (left.length !== right.length) {
    crypto.timingSafeEqual(left, left)
    return false
  }
  return crypto.timingSafeEqual(left, right)
}
