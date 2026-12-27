import { get } from '@vercel/blob'

async function streamToText(stream: ReadableStream<Uint8Array>): Promise<string> {
  return new Response(stream).text()
}

async function readWithAccess(pathname: string, access: 'private' | 'public'): Promise<unknown> {
  const result = await get(pathname, { access, useCache: false })
  if (!result || result.statusCode !== 200 || !result.stream) return null
  const text = await streamToText(result.stream)
  if (!text.trim()) return null
  return JSON.parse(text) as unknown
}

export async function readBlobJson(pathname: string, fallbackUrl?: string): Promise<unknown> {
  for (const access of ['private', 'public'] as const) {
    try {
      const payload = await readWithAccess(pathname, access)
      if (payload !== null) return payload
    } catch {
      // Try the other access mode, then the public URL fallback.
    }
  }

  if (!fallbackUrl) return null

  try {
    const response = await fetch(fallbackUrl, { cache: 'no-store' })
    if (!response.ok) return null
    return (await response.json()) as unknown
  } catch {
    return null
  }
}
