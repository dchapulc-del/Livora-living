import crypto from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { get } from '@vercel/blob'
import {
  daysForRange,
  mexicoCityDay,
  normalizeAnalyticsEvent,
  summarizeAnalytics,
  type AnalyticsEvent,
  type AnalyticsEventInput,
  type AnalyticsRange,
  type AnalyticsSummary,
} from '../../src/lib/analyticsEvents.js'
import { readLeads } from './leads.js'
import { redisConfigured, redisPipeline } from './upstashRedis.js'

export const ANALYTICS_PREFIX = 'analytics/days/'
export const ANALYTICS_REDIS_PREFIX = 'livora:analytics:events:'
const MAX_EVENTS_PER_DAY = 5000
const REDIS_TTL_SECONDS = 40 * 24 * 60 * 60
const LOCAL_DIR = path.join(process.cwd(), '.data', 'analytics', 'days')

type DayFile = {
  v: 1
  day: string
  events: AnalyticsEvent[]
}

const writeQueue = new Map<string, Promise<void>>()

function blobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN)
}

function localFallbackEnabled(): boolean {
  return !process.env.VERCEL
}

export function analyticsRedisConfigured(): boolean {
  return redisConfigured()
}

export function analyticsStorageConfigured(): boolean {
  return redisConfigured() || blobConfigured() || localFallbackEnabled()
}

/** New events are recorded in Upstash Redis, or in local files during development. */
export function analyticsRecordingEnabled(): boolean {
  return redisConfigured() || localFallbackEnabled()
}

function dayPath(day: string): string {
  return `${ANALYTICS_PREFIX}${day}.json`
}

function redisDayKey(day: string): string {
  return `${ANALYTICS_REDIS_PREFIX}${day}`
}

function emptyDay(day: string): DayFile {
  return { v: 1, day, events: [] }
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
}

function parseEvent(input: unknown): AnalyticsEvent | null {
  const raw = asRecord(input)
  const event = normalizeAnalyticsEvent(raw, {
    id: typeof raw.id === 'string' ? raw.id : '',
    ts: typeof raw.ts === 'string' ? raw.ts : '',
  })
  if (!event || !event.id || !event.ts) return null
  return event
}

function normalizeDayFile(day: string, input: unknown): DayFile {
  const data = asRecord(input)
  const events = Array.isArray(data.events)
    ? data.events.map(parseEvent).filter((item): item is AnalyticsEvent => item !== null)
    : []
  return { v: 1, day, events }
}

function parseRedisEvents(input: unknown): AnalyticsEvent[] {
  if (!Array.isArray(input)) return []
  return input
    .map((item) => {
      if (typeof item !== 'string') return parseEvent(item)
      try {
        return parseEvent(JSON.parse(item) as unknown)
      } catch {
        return null
      }
    })
    .filter((item): item is AnalyticsEvent => item !== null)
}

async function streamToText(stream: ReadableStream<Uint8Array>): Promise<string> {
  return new Response(stream).text()
}

async function readBlobDay(day: string): Promise<AnalyticsEvent[]> {
  try {
    const result = await get(dayPath(day), { access: 'private', useCache: false })
    if (!result || result.statusCode !== 200 || !result.stream) return []
    const text = await streamToText(result.stream)
    return normalizeDayFile(day, JSON.parse(text) as unknown).events
  } catch {
    return []
  }
}

async function readLocalDay(day: string): Promise<DayFile> {
  try {
    const raw = await readFile(path.join(LOCAL_DIR, `${day}.json`), 'utf8')
    return normalizeDayFile(day, JSON.parse(raw) as unknown)
  } catch {
    return emptyDay(day)
  }
}

async function writeLocalDay(file: DayFile): Promise<void> {
  await mkdir(LOCAL_DIR, { recursive: true })
  await writeFile(path.join(LOCAL_DIR, `${file.day}.json`), JSON.stringify(file), 'utf8')
}

async function writeRedisEvent(day: string, event: AnalyticsEvent): Promise<void> {
  await redisPipeline([
    ['LPUSH', redisDayKey(day), JSON.stringify(event)],
    ['LTRIM', redisDayKey(day), 0, MAX_EVENTS_PER_DAY - 1],
    ['EXPIRE', redisDayKey(day), REDIS_TTL_SECONDS],
  ])
}

async function readRedisDays(days: string[]): Promise<AnalyticsEvent[]> {
  if (days.length === 0) return []
  const results = await redisPipeline(days.map((day) => ['LRANGE', redisDayKey(day), 0, -1]))
  return results.flatMap((item) => parseRedisEvents(item))
}

function enqueue(day: string, task: () => Promise<void>): Promise<void> {
  const previous = writeQueue.get(day) ?? Promise.resolve()
  const next = previous.then(task, task)
  writeQueue.set(
    day,
    next.then(
      () => undefined,
      () => undefined,
    ),
  )
  return next
}

function mergeEvent(file: DayFile, event: AnalyticsEvent): DayFile {
  if (file.events.some((item) => item.id === event.id)) return file
  const events = [...file.events, event]
  return {
    v: 1,
    day: file.day,
    events: events.length > MAX_EVENTS_PER_DAY ? events.slice(events.length - MAX_EVENTS_PER_DAY) : events,
  }
}

function uniqueEvents(events: AnalyticsEvent[]): AnalyticsEvent[] {
  const seen = new Set<string>()
  const unique: AnalyticsEvent[] = []
  for (const event of events) {
    if (seen.has(event.id)) continue
    seen.add(event.id)
    unique.push(event)
  }
  return unique
}

export async function appendAnalyticsEvent(input: AnalyticsEventInput): Promise<AnalyticsEvent | null> {
  const event = normalizeAnalyticsEvent(input, {
    id: crypto.randomUUID(),
    ts: new Date().toISOString(),
  })
  if (!event) return null

  const day = mexicoCityDay(new Date(event.ts))

  if (redisConfigured()) {
    await writeRedisEvent(day, event)
    return event
  }

  // Production without Upstash stays a no-op. Never write analytics to Blob.
  if (!localFallbackEnabled()) return event

  await enqueue(day, async () => {
    const current = await readLocalDay(day)
    await writeLocalDay(mergeEvent(current, event))
  })
  return event
}

export async function readAnalyticsEvents(range: AnalyticsRange): Promise<AnalyticsEvent[]> {
  if (!analyticsStorageConfigured()) return []
  const days = daysForRange(range)

  if (redisConfigured()) {
    const [redisEvents, blobEvents] = await Promise.all([
      readRedisDays(days).catch(() => []),
      blobConfigured()
        ? Promise.all(days.map((day) => readBlobDay(day))).then((files) => files.flat())
        : Promise.resolve([]),
    ])
    return uniqueEvents([...redisEvents, ...blobEvents])
  }

  if (blobConfigured()) {
    const files = await Promise.all(days.map((day) => readBlobDay(day)))
    return files.flat()
  }

  if (localFallbackEnabled()) {
    const files = await Promise.all(days.map((day) => readLocalDay(day)))
    return files.flatMap((file) => file.events)
  }

  return []
}

export async function readAnalyticsSummary(range: AnalyticsRange): Promise<AnalyticsSummary> {
  const days = daysForRange(range)
  const startDay = days[0] ?? mexicoCityDay()
  const endDay = days[days.length - 1] ?? startDay
  const [events, leads] = await Promise.all([readAnalyticsEvents(range), readLeads().catch(() => [])])
  const leadsInRange = leads.filter((lead) => {
    const day = mexicoCityDay(new Date(lead.createdAt))
    return day >= startDay && day <= endDay
  }).length

  return summarizeAnalytics({
    range,
    events,
    leads: leadsInRange,
  })
}
