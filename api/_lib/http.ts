import type { VercelRequest, VercelResponse } from '@vercel/node'

export function methodNotAllowed(res: VercelResponse, allowed: string[]): void {
  res.setHeader('Allow', allowed.join(', '))
  res.status(405).json({ error: 'Método no permitido.' })
}

export function readJsonBody<T>(req: VercelRequest): T {
  if (typeof req.body === 'string') {
    return JSON.parse(req.body) as T
  }
  return (req.body ?? {}) as T
}

export function noStore(res: VercelResponse): void {
  res.setHeader('Cache-Control', 'no-store')
}
