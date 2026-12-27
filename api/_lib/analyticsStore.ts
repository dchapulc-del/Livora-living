import crypto from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { get, put } from '@vercel/blob'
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

export const ANALYTICS_PREFIX = 'analytics/days/'
const MAX_EVENTS_PER_DAY = 20000
const LOCAL_DIR = path.join(process.cwd(), '.data', 'analytics', 'days')

type DayFile = {
  v: 1
  day: string
  events: AnalyticsEvent[]
}

type LoadedDay = {
  file: DayFile
  etag?: string
}

const writeQueue = new Map<string, Promise<void>>()

function blobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN)
}

function localFallbackEnabled(): boolean {
  return !process.env.VERCEL
}

export function analyticsStorageConfigured(): boolean {
  return blobConfigured() || localFallbackEnabled()
}

function dayPath(day: string): string {
  return `${ANALYTICS_PREFIX}${day}.json`
}

function emptyDay(day: string): DayFile {
  return { v: 1, day, events: [] }
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
}

function normalizeDayFile(day: string, input: unknown): DayFile {
  const data = asRecord(input)
  const events = Array.isArray(data.events)
    ? data.events
        .map((item) => {
          const raw = asRecord(item)
          const event = normalizeAnalyticsEvent(raw, {
            id: typeof raw.id === 'string' ? raw.id : '',
            ts: typeof raw.ts === 'string' ? raw.ts : '',
          })
          if (!event || !event.id || !event.ts) return null
          return event
        })
        .filter((item): item is AnalyticsEvent => item !== null)
    : []
  return { v: 1, day, events }
}

async function streamToText(stream: ReadableStream<Uint8Array>): Promise<string> {
  return new Response(stream).text()
}

async function readBlobDay(day: string): Promise<LoadedDay> {
  try {
    const result = await get(dayPath(day), { access: 'private', useCache: false })
    if (!result || result.statusCode !== 200 || !result.stream) {
      return { file: emptyDay(day) }
    }
    const text = await streamToText(result.stream)
    return {
      file: normalizeDayFile(day, JSON.parse(text) as unknown),
      etag: result.blob.etag,
    }
  } catch {
    return { file: emptyDay(day) }
  }
}

async function writeBlobDay(file: DayFile, etag?: string): Promise<void> {
  await put(dayPath(file.day), JSON.stringify(file), {
    access: 'private',
    allowOverwrite: true,
    contentType: 'application/json',
    addRandomSuffix: false,
    cacheControlMaxAge: 60,
    ...(etag ? { ifMatch: etag } : {}),
  })
}

async function readLocalDay(day: string): Promise<LoadedDay> {
  try {
    const raw = await readFile(path.join(LOCAL_DIR, `${day}.json`), 'utf8')
    return { file: normalizeDayFile(day, JSON.parse(raw) as unknown) }
  } catch {
    return { file: emptyDay(day) }
  }
}

async function writeLocalDay(file: DayFile): Promise<void> {
  await mkdir(LOCAL_DIR, { recursive: true })
  await writeFile(path.join(LOCAL_DIR, `${file.day}.json`), JSON.stringify(file), 'utf8')
}

async function readDay(day: string): Promise<LoadedDay> {
  if (blobConfigured()) return readBlobDay(day)
  if (localFallbackEnabled()) return readLocalDay(day)
  return { file: emptyDay(day) }
}

async function writeDay(file: DayFile, etag?: string): Promise<void> {
  if (blobConfigured()) {
    await writeBlobDay(file, etag)
    return
  }
  if (localFallbackEnabled()) {
    await writeLocalDay(file)
  }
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

function isPreconditionFailed(error: unknown): boolean {
  return Boolean(
    error &&
      typeof error === 'object' &&
      'name' in error &&
      String((error as { name?: string }).name).includes('Precondition'),
  )
}

export async function appendAnalyticsEvent(input: AnalyticsEventInput): Promise<AnalyticsEvent | null> {
  const event = normalizeAnalyticsEvent(input, {
    id: crypto.randomUUID(),
    ts: new Date().toISOString(),
  })
  if (!event) return null
  if (!analyticsStorageConfigured()) return event

  const day = mexicoCityDay(new Date(event.ts))
  await enqueue(day, async () => {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const current = await readDay(day)
      const next = mergeEvent(current.file, event)
      try {
        await writeDay(next, current.etag)
      } catch (error) {
        if (isPreconditionFailed(error) || attempt < 4) continue
        throw error
      }
      const verified = await readDay(day)
      if (verified.file.events.some((item) => item.id === event.id)) return
    }
  })
  return event
}

export async function readAnalyticsEvents(range: AnalyticsRange): Promise<AnalyticsEvent[]> {
  if (!analyticsStorageConfigured()) return []
  const days = daysForRange(range)
  const files = await Promise.all(days.map((day) => readDay(day).catch(() => ({ file: emptyDay(day) }))))
  return files.flatMap((item) => item.file.events)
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
