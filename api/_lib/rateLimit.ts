import type { VercelRequest } from '@vercel/node'

type Bucket = {
  hits: Map<string, number[]>
}

const buckets = new Map<string, Bucket>()

function headerValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? ''
  return value ?? ''
}

export function clientIp(req: VercelRequest): string {
  const forwarded = headerValue(req.headers['x-forwarded-for']).split(',')[0]?.trim()
  return forwarded || req.socket?.remoteAddress || 'unknown'
}

export function rateLimited(scope: string, key: string, limit: number, windowMs: number): boolean {
  const bucket = buckets.get(scope) ?? { hits: new Map<string, number[]>() }
  buckets.set(scope, bucket)

  const now = Date.now()
  const recent = (bucket.hits.get(key) ?? []).filter((stamp) => now - stamp < windowMs)
  if (recent.length >= limit) {
    bucket.hits.set(key, recent)
    return true
  }
  recent.push(now)
  bucket.hits.set(key, recent)
  return false
}
