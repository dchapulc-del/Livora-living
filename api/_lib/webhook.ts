import crypto from 'node:crypto'
import { displaySourceLabel } from '../../src/lib/leadSource.js'
import type { Lead } from './leads.js'

const WEBHOOK_TIMEOUT_MS = 4000

export function webhookAlertsConfigured(): boolean {
  return Boolean(process.env.LEAD_WEBHOOK_URL?.trim())
}

function webhookPayload(lead: Lead) {
  return {
    event: 'lead.created' as const,
    lead: {
      id: lead.id,
      createdAt: lead.createdAt,
      nombre: lead.nombre,
      telefono: lead.telefono,
      correo: lead.correo,
      propiedad: lead.listingTitle || lead.listingSlug || 'Consulta general',
      fechaMudanza: lead.fechaMudanza,
      mensaje: lead.mensaje,
      origen: displaySourceLabel(lead),
      sourcePath: lead.sourcePath,
      landingPath: lead.landingPath,
      referrer: lead.referrer,
      utmSource: lead.utmSource,
      utmMedium: lead.utmMedium,
      utmCampaign: lead.utmCampaign,
      utmContent: lead.utmContent,
    },
  }
}

function isPrivateHostname(hostname: string): boolean {
  const host = hostname.replace(/^\[|\]$/g, '').toLowerCase()
  if (host === 'localhost' || host.endsWith('.local') || host === '::1') return true
  if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(host)) return true
  const match = host.match(/^172\.(\d+)\./)
  if (match) {
    const second = Number(match[1])
    if (second >= 16 && second <= 31) return true
  }
  return false
}

function isSafeWebhookUrl(value: string): boolean {
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:') return false
    if (url.username || url.password) return false
    return !isPrivateHostname(url.hostname)
  } catch {
    return false
  }
}

export async function sendLeadWebhook(lead: Lead): Promise<void> {
  const url = process.env.LEAD_WEBHOOK_URL?.trim()
  if (!url || !isSafeWebhookUrl(url)) return

  const rawBody = JSON.stringify(webhookPayload(lead))
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  const secret = process.env.LEAD_WEBHOOK_SECRET?.trim()
  if (secret) {
    const timestamp = Math.floor(Date.now() / 1000)
    const sig = crypto.createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('hex')
    headers['X-Livora-Signature'] = `t=${timestamp},v1=${sig}`
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), WEBHOOK_TIMEOUT_MS)

  try {
    await fetch(url, {
      method: 'POST',
      headers,
      body: rawBody,
      signal: controller.signal,
    })
  } finally {
    clearTimeout(timeout)
  }
}
