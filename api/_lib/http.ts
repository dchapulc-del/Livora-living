import type { VercelRequest, VercelResponse } from '@vercel/node'

export class InvalidJsonError extends Error {
  constructor(message = 'JSON inválido.') {
    super(message)
    this.name = 'InvalidJsonError'
  }
}

export function methodNotAllowed(res: VercelResponse, allowed: string[]): void {
  res.setHeader('Allow', allowed.join(', '))
  res.status(405).json({ error: 'Método no permitido.' })
}

export function isInvalidJsonError(error: unknown): boolean {
  if (error instanceof InvalidJsonError || error instanceof SyntaxError) return true
  if (!error || typeof error !== 'object') return false
  const name = 'name' in error ? String(error.name) : ''
  const message = 'message' in error ? String(error.message) : ''
  return (
    name === 'InvalidJsonError' ||
    name === 'SyntaxError' ||
    /invalid json|unexpected token|unexpected end of json|json parse/i.test(message)
  )
}

export function readJsonBody<T>(req: VercelRequest, maxBytes = 1_000_000): T {
  try {
    const raw = req.body

    if (typeof raw === 'string') {
      if (raw.length > maxBytes) throw new InvalidJsonError('El cuerpo de la solicitud es demasiado grande.')
      try {
        return JSON.parse(raw) as T
      } catch {
        throw new InvalidJsonError()
      }
    }

    if (typeof Buffer !== 'undefined' && Buffer.isBuffer(raw)) {
      if (raw.byteLength > maxBytes) throw new InvalidJsonError('El cuerpo de la solicitud es demasiado grande.')
      try {
        return JSON.parse(raw.toString('utf8')) as T
      } catch {
        throw new InvalidJsonError()
      }
    }

    if (raw && typeof raw === 'object') {
      const encoded = JSON.stringify(raw)
      if (encoded.length > maxBytes) throw new InvalidJsonError('El cuerpo de la solicitud es demasiado grande.')
      return raw as T
    }

    return {} as T
  } catch (error) {
    if (isInvalidJsonError(error)) {
      throw error instanceof InvalidJsonError ? error : new InvalidJsonError()
    }
    throw error
  }
}

export function noStore(res: VercelResponse): void {
  res.setHeader('Cache-Control', 'no-store')
}
