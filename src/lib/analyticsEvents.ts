import {
  formatUtmCampaign,
  formatUtmSource,
  mapReferrerHost,
  sanitizeLandingPath,
  sanitizeUtm,
} from './leadSource.js'
import { safeDecodeURIComponent } from './safeUrl.js'

export const ANALYTICS_TIMEZONE = 'America/Mexico_City'

export const ANALYTICS_EVENT_TYPES = ['pageview', 'whatsapp_click', 'pdf_download'] as const

export type AnalyticsEventType = (typeof ANALYTICS_EVENT_TYPES)[number]

export type AnalyticsRange = 'today' | '7d' | '30d'

export type AnalyticsEvent = {
  id: string
  type: AnalyticsEventType
  ts: string
  path: string
  listingSlug: string
  listingTitle: string
  referrerHost: string
  utmSource: string
  utmMedium: string
  utmCampaign: string
}

export type AnalyticsEventInput = {
  type?: unknown
  path?: unknown
  listingSlug?: unknown
  listingTitle?: unknown
  referrerHost?: unknown
  referrer?: unknown
  utmSource?: unknown
  utmMedium?: unknown
  utmCampaign?: unknown
  utm_source?: unknown
  utm_medium?: unknown
  utm_campaign?: unknown
}

export type AnalyticsPropertyRow = {
  slug: string
  title: string
  views: number
  whatsappClicks: number
  pdfDownloads: number
}

export type AnalyticsSourceRow = {
  label: string
  visits: number
  whatsappClicks: number
}

export type AnalyticsCampaignRow = {
  campaign: string
  source: string
  visits: number
  whatsappClicks: number
}

export type AnalyticsSummary = {
  range: AnalyticsRange
  timezone: string
  startDay: string
  endDay: string
  visits: number
  whatsappClicks: number
  whatsappRate: number
  pdfDownloads: number
  leads: number
  properties: AnalyticsPropertyRow[]
  sources: AnalyticsSourceRow[]
  campaigns: AnalyticsCampaignRow[]
}

const BOT_PATTERN =
  /bot|crawl|spider|slurp|facebookexternalhit|bingpreview|pingdom|monitor|headless|phantom|selenium|lighthouse|pagespeed|prerender/i

const HOST_PATTERN = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const KNOWN_SOURCE_LABELS = new Set([
  'Facebook',
  'Instagram',
  'Google',
  'WhatsApp',
  'TikTok',
  'X',
  'Directo',
])

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function clip(value: string, max: number): string {
  return value.slice(0, max)
}

export function isAnalyticsEventType(value: unknown): value is AnalyticsEventType {
  return typeof value === 'string' && (ANALYTICS_EVENT_TYPES as readonly string[]).includes(value)
}

export function isAnalyticsRange(value: unknown): value is AnalyticsRange {
  return value === 'today' || value === '7d' || value === '30d'
}

export function isLikelyBot(userAgent: string): boolean {
  return BOT_PATTERN.test(userAgent)
}

export function isAdminPath(path: string): boolean {
  return path === '/admin' || path.startsWith('/admin/')
}

export function mexicoCityDay(date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: ANALYTICS_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

export function shiftDay(day: string, delta: number): string {
  const [year, month, date] = day.split('-').map(Number)
  const shifted = new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, (date ?? 1) + delta))
  return shifted.toISOString().slice(0, 10)
}

export function daysForRange(range: AnalyticsRange, today = mexicoCityDay()): string[] {
  const length = range === 'today' ? 1 : range === '7d' ? 7 : 30
  return Array.from({ length }, (_, index) => shiftDay(today, index - (length - 1)))
}

export function sanitizeAnalyticsPath(value: unknown): string {
  const path = sanitizeLandingPath(value)
  if (!path || isAdminPath(path)) return ''
  return path
}

export function sanitizeListingSlug(value: unknown): string {
  const slug = clip(asString(value).toLowerCase(), 80)
  return SLUG_PATTERN.test(slug) ? slug : ''
}

export function sanitizeListingTitle(value: unknown): string {
  return clip(asString(value).replace(/\s+/g, ' '), 160)
}

export function sanitizeReferrerHost(value: unknown): string {
  const raw = asString(value).toLowerCase().replace(/^www\./, '')
  if (!raw) return ''
  if (HOST_PATTERN.test(raw) || raw === 'localhost') return clip(raw, 120)
  try {
    const url = new URL(raw.includes('://') ? raw : `https://${raw}`)
    const host = url.hostname.replace(/^www\./i, '').toLowerCase()
    return HOST_PATTERN.test(host) || host === 'localhost' ? clip(host, 120) : ''
  } catch {
    return ''
  }
}

export function listingFromPath(path: string): { slug: string; title: string } {
  const normalized = path.startsWith('/en/') ? path.slice(3) : path
  if (!normalized.startsWith('/hogares/')) return { slug: '', title: '' }
  const slug = sanitizeListingSlug(safeDecodeURIComponent(normalized.slice('/hogares/'.length).split('/')[0] ?? ''))
  return { slug, title: '' }
}

export function normalizeAnalyticsEvent(
  input: AnalyticsEventInput,
  extras?: { id?: string; ts?: string },
): AnalyticsEvent | null {
  if (!isAnalyticsEventType(input.type)) return null
  const path = sanitizeAnalyticsPath(input.path)
  if (!path) return null

  const fromPath = listingFromPath(path)
  const listingSlug = sanitizeListingSlug(input.listingSlug) || fromPath.slug
  const listingTitle = sanitizeListingTitle(input.listingTitle)
  const referrerHost = sanitizeReferrerHost(input.referrerHost || input.referrer)

  return {
    id: extras?.id || '',
    type: input.type,
    ts: extras?.ts || new Date().toISOString(),
    path,
    listingSlug,
    listingTitle,
    referrerHost,
    utmSource: sanitizeUtm(input.utmSource ?? input.utm_source),
    utmMedium: sanitizeUtm(input.utmMedium ?? input.utm_medium),
    utmCampaign: sanitizeUtm(input.utmCampaign ?? input.utm_campaign),
  }
}

export function trafficSourceLabel(event: Pick<AnalyticsEvent, 'utmSource' | 'referrerHost'>): string {
  if (event.utmSource) {
    return formatUtmSource(event.utmSource) || 'Otros'
  }
  if (!event.referrerHost) return 'Directo'
  const mapped = mapReferrerHost(event.referrerHost)
  if (KNOWN_SOURCE_LABELS.has(mapped)) return mapped
  return 'Otros'
}

function propertyKey(event: AnalyticsEvent): string {
  return event.listingSlug || '_general'
}

function propertyTitle(event: AnalyticsEvent): string {
  if (event.listingTitle) return event.listingTitle
  if (event.listingSlug) return event.listingSlug
  return 'Sitio general'
}

export function summarizeAnalytics(options: {
  range: AnalyticsRange
  events: AnalyticsEvent[]
  leads: number
  today?: string
}): AnalyticsSummary {
  const days = daysForRange(options.range, options.today)
  const startDay = days[0] ?? mexicoCityDay()
  const endDay = days[days.length - 1] ?? startDay
  const allowed = new Set(days)

  const properties = new Map<string, AnalyticsPropertyRow>()
  const sources = new Map<string, AnalyticsSourceRow>()
  const campaigns = new Map<string, AnalyticsCampaignRow>()

  let visits = 0
  let whatsappClicks = 0
  let pdfDownloads = 0

  for (const event of options.events) {
    const day = mexicoCityDay(new Date(event.ts))
    if (!allowed.has(day)) continue

    if (event.type === 'pageview') visits += 1
    if (event.type === 'whatsapp_click') whatsappClicks += 1
    if (event.type === 'pdf_download') pdfDownloads += 1

    if (event.listingSlug || event.type !== 'pageview') {
      const key = propertyKey(event)
      const current = properties.get(key) ?? {
        slug: event.listingSlug,
        title: propertyTitle(event),
        views: 0,
        whatsappClicks: 0,
        pdfDownloads: 0,
      }
      if (event.listingTitle) current.title = event.listingTitle
      if (event.type === 'pageview') current.views += 1
      if (event.type === 'whatsapp_click') current.whatsappClicks += 1
      if (event.type === 'pdf_download') current.pdfDownloads += 1
      properties.set(key, current)
    }

    const sourceLabel = trafficSourceLabel(event)
    const source = sources.get(sourceLabel) ?? { label: sourceLabel, visits: 0, whatsappClicks: 0 }
    if (event.type === 'pageview') source.visits += 1
    if (event.type === 'whatsapp_click') source.whatsappClicks += 1
    sources.set(sourceLabel, source)

    if (event.utmCampaign) {
      const campaignName = formatUtmCampaign(event.utmCampaign) || event.utmCampaign
      const campaignKey = `${campaignName}::${sourceLabel}`
      const campaign = campaigns.get(campaignKey) ?? {
        campaign: campaignName,
        source: sourceLabel,
        visits: 0,
        whatsappClicks: 0,
      }
      if (event.type === 'pageview') campaign.visits += 1
      if (event.type === 'whatsapp_click') campaign.whatsappClicks += 1
      campaigns.set(campaignKey, campaign)
    }
  }

  const propertyRows = [...properties.values()]
    .filter((row) => row.views || row.whatsappClicks || row.pdfDownloads)
    .sort((a, b) => b.views - a.views || b.whatsappClicks - a.whatsappClicks || a.title.localeCompare(b.title, 'es'))

  const sourceRows = [...sources.values()]
    .filter((row) => row.visits || row.whatsappClicks)
    .sort((a, b) => b.visits - a.visits || b.whatsappClicks - a.whatsappClicks || a.label.localeCompare(b.label, 'es'))

  const campaignRows = [...campaigns.values()]
    .filter((row) => row.visits || row.whatsappClicks)
    .sort((a, b) => b.visits - a.visits || a.campaign.localeCompare(b.campaign, 'es'))

  return {
    range: options.range,
    timezone: ANALYTICS_TIMEZONE,
    startDay,
    endDay,
    visits,
    whatsappClicks,
    whatsappRate: visits > 0 ? whatsappClicks / visits : 0,
    pdfDownloads,
    leads: options.leads,
    properties: propertyRows,
    sources: sourceRows,
    campaigns: campaignRows,
  }
}
