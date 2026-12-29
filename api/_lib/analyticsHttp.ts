import type { VercelRequest, VercelResponse } from '@vercel/node'
import {
  isAnalyticsRange,
  isLikelyBot,
  normalizeAnalyticsEvent,
  type AnalyticsEventInput,
} from '../../src/lib/analyticsEvents.js'
import { requireAuth } from './auth.js'
import {
  analyticsRecordingEnabled,
  analyticsRedisConfigured,
  analyticsStorageConfigured,
  appendAnalyticsEvent,
  readAnalyticsSummary,
} from './analyticsStore.js'

const MAX_BODY_BYTES = 4096
const RATE_WINDOW_MS = 60_000
const RATE_LIMIT = 80
const hits = new Map<string, number[]>()

function headerValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? ''
  return value ?? ''
}

function clientIp(req: VercelRequest): string {
  const forwarded = headerValue(req.headers['x-forwarded-for']).split(',')[0]?.trim()
  return forwarded || req.socket?.remoteAddress || 'unknown'
}

function rateLimited(ip: string): boolean {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((stamp) => now - stamp < RATE_WINDOW_MS)
  if (recent.length >= RATE_LIMIT) {
    hits.set(ip, recent)
    return true
  }
  recent.push(now)
  hits.set(ip, recent)
  return false
}

function parseBody(req: VercelRequest): AnalyticsEventInput {
  const raw = req.body
  if (!raw) return {}
  if (typeof raw === 'string') {
    if (raw.length > MAX_BODY_BYTES) return {}
    try {
      return JSON.parse(raw) as AnalyticsEventInput
    } catch {
      return {}
    }
  }
  if (typeof Buffer !== 'undefined' && Buffer.isBuffer(raw)) {
    if (raw.length > MAX_BODY_BYTES) return {}
    try {
      return JSON.parse(raw.toString('utf8')) as AnalyticsEventInput
    } catch {
      return {}
    }
  }
  if (typeof raw === 'object') {
    const encoded = JSON.stringify(raw)
    if (encoded.length > MAX_BODY_BYTES) return {}
    return raw as AnalyticsEventInput
  }
  return {}
}

function queryValue(req: VercelRequest, key: string): string {
  const value = req.query[key]
  if (Array.isArray(value)) return value[0] ?? ''
  return value ?? ''
}

export function isAnalyticsSummaryRequest(req: VercelRequest): boolean {
  return queryValue(req, 'view') === 'analytics'
}

export async function handlePublicAnalyticsEvent(req: VercelRequest, res: VercelResponse) {
  try {
    const userAgent = headerValue(req.headers['user-agent'])
    if (isLikelyBot(userAgent) || rateLimited(clientIp(req))) {
      res.status(204).end()
      return
    }

    const event = normalizeAnalyticsEvent(parseBody(req))
    if (!event) {
      res.status(204).end()
      return
    }

    await appendAnalyticsEvent(event)
    res.status(204).end()
  } catch {
    res.status(204).end()
  }
}

export async function handleAdminAnalyticsSummary(req: VercelRequest, res: VercelResponse) {
  if (!requireAuth(req, res)) return

  const requested = queryValue(req, 'range') || '7d'
  const range = isAnalyticsRange(requested) ? requested : '7d'

  try {
    const summary = await readAnalyticsSummary(range)
    res.status(200).json({
      ...summary,
      storageConfigured: analyticsStorageConfigured(),
      recordingEnabled: analyticsRecordingEnabled(),
      redisConfigured: analyticsRedisConfigured(),
    })
  } catch {
    res.status(200).json({
      range,
      timezone: 'America/Mexico_City',
      startDay: '',
      endDay: '',
      visits: 0,
      whatsappClicks: 0,
      whatsappRate: 0,
      pdfDownloads: 0,
      leads: 0,
      properties: [],
      sources: [],
      campaigns: [],
      storageConfigured: analyticsStorageConfigured(),
      recordingEnabled: analyticsRecordingEnabled(),
      redisConfigured: analyticsRedisConfigured(),
    })
  }
}
