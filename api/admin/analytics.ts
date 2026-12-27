import type { VercelRequest, VercelResponse } from '@vercel/node'
import { isAnalyticsRange } from '../../src/lib/analyticsEvents.js'
import { requireAuth } from '../_lib/auth.js'
import { analyticsStorageConfigured, readAnalyticsSummary } from '../_lib/analyticsStore.js'
import { methodNotAllowed, noStore } from '../_lib/http.js'

function queryRange(req: VercelRequest): string {
  const value = req.query.range
  if (Array.isArray(value)) return value[0] ?? ''
  return value ?? ''
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    methodNotAllowed(res, ['GET'])
    return
  }

  noStore(res)
  if (!requireAuth(req, res)) return

  const requested = queryRange(req) || '7d'
  const range = isAnalyticsRange(requested) ? requested : '7d'

  try {
    const summary = await readAnalyticsSummary(range)
    res.status(200).json({
      ...summary,
      storageConfigured: analyticsStorageConfigured(),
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
    })
  }
}
