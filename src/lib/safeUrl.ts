const BLOCKED_MEDIA_HOSTS = new Set(['nesteyliving.com'])
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function safeDecodeURIComponent(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export function isSafeInternalHref(href: string): boolean {
  const value = href.trim()
  if (!value.startsWith('/') || value.startsWith('//')) return false
  if (value.includes('\\') || value.includes('://')) return false
  const lowered = value.toLowerCase()
  return !lowered.startsWith('/javascript:') && !lowered.includes('\n') && !lowered.includes('\r')
}

export function sanitizeInternalHref(value: unknown, fallback = '/'): string {
  const href = typeof value === 'string' ? value.trim() : ''
  return isSafeInternalHref(href) ? href : fallback
}

function isBlockedMediaHost(hostname: string): boolean {
  const host = hostname.replace(/^www\./i, '').toLowerCase()
  return BLOCKED_MEDIA_HOSTS.has(host) || host.endsWith('.nesteyliving.com')
}

export function sanitizeMediaUrl(value: unknown): string {
  const src = typeof value === 'string' ? value.trim() : ''
  if (!src) return ''
  if (src.startsWith('/') && !src.startsWith('//')) {
    if (src.includes('\\') || src.includes('\n') || src.includes('\r')) return ''
    return src
  }

  try {
    const url = new URL(src)
    if (url.protocol !== 'https:') return ''
    if (isBlockedMediaHost(url.hostname)) return ''
    return url.toString()
  } catch {
    return ''
  }
}

export function sanitizeEmailAddress(value: unknown): string {
  const email = typeof value === 'string' ? value.trim() : ''
  if (!email || email.length > 160 || /[\r\n<>]/.test(email)) return ''
  return EMAIL_PATTERN.test(email) ? email : ''
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}
