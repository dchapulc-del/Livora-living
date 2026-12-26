import {
  deriveSourceLabel,
  EMPTY_ATTRIBUTION,
  hasAttributionRecord,
  normalizeAttributionFields,
  sanitizeLandingPath,
  sanitizeReferrer,
  sanitizeUtm,
  type LeadAttributionFields,
} from './leadSource'

const STORAGE_KEY = 'livora.leadAttribution'

let memoryAttribution: LeadAttributionFields | null = null

type IncomingUtms = Pick<LeadAttributionFields, 'utmSource' | 'utmMedium' | 'utmCampaign' | 'utmContent'>

function readUtmsFromSearch(search: string): IncomingUtms {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
  return {
    utmSource: sanitizeUtm(params.get('utm_source') ?? ''),
    utmMedium: sanitizeUtm(params.get('utm_medium') ?? ''),
    utmCampaign: sanitizeUtm(params.get('utm_campaign') ?? ''),
    utmContent: sanitizeUtm(params.get('utm_content') ?? ''),
  }
}

function hasAnyUtm(utms: IncomingUtms): boolean {
  return Boolean(utms.utmSource || utms.utmMedium || utms.utmCampaign || utms.utmContent)
}

function externalReferrer(): string {
  const sanitized = sanitizeReferrer(typeof document === 'undefined' ? '' : document.referrer)
  if (!sanitized) return ''
  try {
    if (new URL(sanitized).origin === window.location.origin) return ''
  } catch {
    return ''
  }
  return sanitized
}

function currentLandingPath(): string {
  return sanitizeLandingPath(window.location.pathname || '/') || '/'
}

function readStored(): LeadAttributionFields | null {
  if (memoryAttribution) return memoryAttribution
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<LeadAttributionFields>
    const stored = normalizeAttributionFields(parsed)
    if (!hasAttributionRecord(stored)) return null
    if (!stored.landingPath) stored.landingPath = '/'
    memoryAttribution = stored
    return stored
  } catch {
    return null
  }
}

function writeStored(value: LeadAttributionFields): void {
  memoryAttribution = value
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  } catch {
    // Keep the in-memory copy when sessionStorage is unavailable.
  }
}

export function captureLeadAttribution(): LeadAttributionFields {
  if (typeof window === 'undefined') {
    return { ...EMPTY_ATTRIBUTION, landingPath: '/', sourceLabel: 'Directo' }
  }

  const incomingUtms = readUtmsFromSearch(window.location.search)
  const stored = readStored()

  if (!stored) {
    const next = normalizeAttributionFields({
      ...incomingUtms,
      referrer: externalReferrer(),
      landingPath: currentLandingPath(),
    })
    writeStored(next)
    return next
  }

  if (!hasAnyUtm(incomingUtms)) return stored

  const next = normalizeAttributionFields({
    ...stored,
    utmSource: incomingUtms.utmSource || stored.utmSource,
    utmMedium: incomingUtms.utmMedium || stored.utmMedium,
    utmCampaign: incomingUtms.utmCampaign || stored.utmCampaign,
    utmContent: incomingUtms.utmContent || stored.utmContent,
  })
  next.sourceLabel = deriveSourceLabel(next)
  writeStored(next)
  return next
}

export function getLeadAttribution(): LeadAttributionFields {
  return captureLeadAttribution()
}
