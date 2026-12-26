export const ATTRIBUTION_LIMITS = {
  utm: 120,
  referrer: 500,
  landingPath: 300,
  sourceLabel: 180,
} as const

export type LeadAttributionFields = {
  utmSource: string
  utmMedium: string
  utmCampaign: string
  utmContent: string
  referrer: string
  landingPath: string
  sourceLabel: string
}

export const EMPTY_ATTRIBUTION: LeadAttributionFields = {
  utmSource: '',
  utmMedium: '',
  utmCampaign: '',
  utmContent: '',
  referrer: '',
  landingPath: '',
  sourceLabel: '',
}

const KNOWN_UTM_SOURCES: Record<string, string> = {
  facebook: 'Facebook',
  fb: 'Facebook',
  instagram: 'Instagram',
  ig: 'Instagram',
  google: 'Google',
  whatsapp: 'WhatsApp',
  wa: 'WhatsApp',
  tiktok: 'TikTok',
  x: 'X',
  twitter: 'X',
}

function asTrimmedString(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

export function clipAttribution(value: string, max: number): string {
  let cleaned = ''
  for (const char of value) {
    const code = char.charCodeAt(0)
    if (code >= 32 && code !== 127) cleaned += char
  }
  return cleaned.trim().slice(0, max)
}

export function sanitizeUtm(value: unknown): string {
  return clipAttribution(asTrimmedString(value), ATTRIBUTION_LIMITS.utm)
}

export function sanitizeLandingPath(value: unknown): string {
  const raw = clipAttribution(asTrimmedString(value), ATTRIBUTION_LIMITS.landingPath)
  if (!raw.startsWith('/') || raw.startsWith('//')) return ''
  return raw.split('?')[0]?.split('#')[0] || ''
}

export function sanitizeReferrer(value: unknown): string {
  const raw = clipAttribution(asTrimmedString(value), ATTRIBUTION_LIMITS.referrer)
  if (!raw) return ''
  try {
    const url = new URL(raw)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return ''
    return clipAttribution(url.toString(), ATTRIBUTION_LIMITS.referrer)
  } catch {
    return ''
  }
}

function hostnameOf(referrer: string): string {
  const sanitized = sanitizeReferrer(referrer)
  if (!sanitized) return ''
  try {
    return new URL(sanitized).hostname.replace(/^www\./i, '').toLowerCase()
  } catch {
    return ''
  }
}

function hostMatches(hostname: string, domain: string): boolean {
  return hostname === domain || hostname.endsWith(`.${domain}`)
}

function titleCaseLabel(value: string): string {
  return value.replace(/\b\p{L}/gu, (char) => char.toUpperCase())
}

export function formatUtmSource(value: string): string {
  const cleaned = sanitizeUtm(value).replace(/[_+-]+/g, ' ').replace(/\s+/g, ' ').trim()
  if (!cleaned) return ''
  const compact = cleaned.toLowerCase().replace(/\s+/g, '')
  return KNOWN_UTM_SOURCES[cleaned.toLowerCase()] || KNOWN_UTM_SOURCES[compact] || titleCaseLabel(cleaned)
}

export function formatUtmCampaign(value: string): string {
  return sanitizeUtm(value).replace(/[_+]+/g, ' ').replace(/\s+/g, ' ').trim()
}

export function mapReferrerHost(hostname: string): string {
  const host = hostname.replace(/^www\./i, '').toLowerCase()
  if (!host) return ''
  if (host === 'fb.com' || host === 'fb.me' || hostMatches(host, 'facebook.com')) return 'Facebook'
  if (hostMatches(host, 'instagram.com')) return 'Instagram'
  if (host.includes('google.')) return 'Google'
  if (host === 'wa.me' || hostMatches(host, 'whatsapp.com')) return 'WhatsApp'
  if (hostMatches(host, 'tiktok.com')) return 'TikTok'
  if (host === 't.co' || hostMatches(host, 'x.com') || hostMatches(host, 'twitter.com')) return 'X'
  return host
}

export function deriveSourceLabel(input: {
  utmSource?: unknown
  utmCampaign?: unknown
  referrer?: unknown
}): string {
  const utmSource = sanitizeUtm(input.utmSource)
  if (utmSource) {
    const source = formatUtmSource(utmSource) || utmSource
    const campaign = formatUtmCampaign(asTrimmedString(input.utmCampaign))
    const label = campaign ? `${source} · ${campaign}` : source
    return clipAttribution(label, ATTRIBUTION_LIMITS.sourceLabel)
  }

  const host = hostnameOf(asTrimmedString(input.referrer))
  if (host) return clipAttribution(mapReferrerHost(host), ATTRIBUTION_LIMITS.sourceLabel)
  return 'Directo'
}

export function hasAttributionRecord(fields: Partial<LeadAttributionFields> | null | undefined): boolean {
  if (!fields) return false
  return Boolean(
    fields.sourceLabel?.trim() ||
      fields.utmSource?.trim() ||
      fields.utmMedium?.trim() ||
      fields.utmCampaign?.trim() ||
      fields.utmContent?.trim() ||
      fields.referrer?.trim() ||
      fields.landingPath?.trim(),
  )
}

export function displaySourceLabel(fields: Partial<LeadAttributionFields> | null | undefined): string {
  if (!hasAttributionRecord(fields)) return 'Sin registro'
  const stored = fields?.sourceLabel?.trim()
  if (stored) return stored
  return deriveSourceLabel({
    utmSource: fields?.utmSource,
    utmCampaign: fields?.utmCampaign,
    referrer: fields?.referrer,
  })
}

export function displayAttributionValue(value: string | undefined): string {
  return value?.trim() ? value.trim() : '—'
}

export function normalizeAttributionFields(
  input: {
    utmSource?: unknown
    utmMedium?: unknown
    utmCampaign?: unknown
    utmContent?: unknown
    utm_source?: unknown
    utm_medium?: unknown
    utm_campaign?: unknown
    utm_content?: unknown
    referrer?: unknown
    landingPath?: unknown
    sourceLabel?: unknown
  },
  options?: { deriveLabel?: boolean },
): LeadAttributionFields {
  const utmSource = sanitizeUtm(input.utmSource ?? input.utm_source)
  const utmMedium = sanitizeUtm(input.utmMedium ?? input.utm_medium)
  const utmCampaign = sanitizeUtm(input.utmCampaign ?? input.utm_campaign)
  const utmContent = sanitizeUtm(input.utmContent ?? input.utm_content)
  const referrer = sanitizeReferrer(input.referrer)
  const landingPath = sanitizeLandingPath(input.landingPath)
  const storedLabel = clipAttribution(asTrimmedString(input.sourceLabel), ATTRIBUTION_LIMITS.sourceLabel)
  const captured = hasAttributionRecord({
    utmSource,
    utmMedium,
    utmCampaign,
    utmContent,
    referrer,
    landingPath,
    sourceLabel: storedLabel,
  })

  let sourceLabel = ''
  if (captured) {
    sourceLabel =
      options?.deriveLabel === false && storedLabel
        ? storedLabel
        : deriveSourceLabel({ utmSource, utmCampaign, referrer })
  }

  return {
    utmSource,
    utmMedium,
    utmCampaign,
    utmContent,
    referrer,
    landingPath,
    sourceLabel,
  }
}
