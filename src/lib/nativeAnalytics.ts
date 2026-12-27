import { getLeadAttribution } from './leadAttribution'
import {
  isAdminPath,
  isLikelyBot,
  listingFromPath,
  sanitizeListingSlug,
  sanitizeListingTitle,
  type AnalyticsEventType,
} from './analyticsEvents'

type NativeEventDetails = {
  listingSlug?: string
  listingTitle?: string
}

const ENDPOINT = '/api/public-data'

let lastPageviewKey = ''
let lastPageviewAt = 0

function currentPath(): string {
  if (typeof window === 'undefined') return '/'
  return window.location.pathname || '/'
}

function shouldSkipTracking(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return true
  if (isAdminPath(currentPath())) return true
  if (isLikelyBot(navigator.userAgent || '')) return true
  return false
}

function referrerHost(): string {
  const attribution = getLeadAttribution()
  if (!attribution.referrer) return ''
  try {
    return new URL(attribution.referrer).hostname.replace(/^www\./i, '').toLowerCase()
  } catch {
    return ''
  }
}

function sendPayload(payload: Record<string, string>): void {
  const body = JSON.stringify(payload)
  try {
    if (typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([body], { type: 'application/json' })
      if (navigator.sendBeacon(ENDPOINT, blob)) return
    }
  } catch {
    // Fall through to fetch when sendBeacon is unavailable or blocked.
  }

  void fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
    credentials: 'omit',
  }).catch(() => undefined)
}

export function trackNativeEvent(type: AnalyticsEventType, details?: NativeEventDetails): void {
  if (shouldSkipTracking()) return

  const path = currentPath()
  const fromPath = listingFromPath(path)
  const attribution = getLeadAttribution()
  const listingSlug = sanitizeListingSlug(details?.listingSlug) || fromPath.slug
  const listingTitle = sanitizeListingTitle(details?.listingTitle)

  if (type === 'pageview') {
    const key = `${path}|${listingSlug}`
    const now = Date.now()
    if (key === lastPageviewKey && now - lastPageviewAt < 1500) return
    lastPageviewKey = key
    lastPageviewAt = now
  }

  sendPayload({
    type,
    path,
    listingSlug,
    listingTitle,
    referrerHost: referrerHost(),
    utmSource: attribution.utmSource,
    utmMedium: attribution.utmMedium,
    utmCampaign: attribution.utmCampaign,
  })
}

export function trackNativePageview(details?: NativeEventDetails): void {
  trackNativeEvent('pageview', details)
}

export function trackNativeWhatsappClick(details?: NativeEventDetails): void {
  trackNativeEvent('whatsapp_click', details)
}

export function trackNativePdfDownload(details?: NativeEventDetails): void {
  trackNativeEvent('pdf_download', details)
}
