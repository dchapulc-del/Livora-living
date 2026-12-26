import type { VercelRequest } from '@vercel/node'
import { readCatalog } from './catalog.js'
import { displaySourceLabel } from '../../src/lib/leadSource.js'
import type { Lead } from './leads.js'
import { requestOrigin } from './seo.js'

function digitsOnly(value: string): string {
  return value.replace(/\D/g, '')
}

function whatsappNumber(value: string): string {
  const digits = digitsOnly(value)
  if (!digits) return ''
  return digits.startsWith('52') ? digits : `52${digits}`
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function formatMoveDate(value: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value || 'Sin fecha'
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1))
  return new Intl.DateTimeFormat('es-MX', {
    timeZone: 'UTC',
    dateStyle: 'long',
  }).format(date)
}

export function emailAlertsConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim())
}

async function notificationRecipient(): Promise<string> {
  const configured = process.env.LEAD_NOTIFICATION_EMAIL?.trim()
  if (configured) return configured
  try {
    const catalog = await readCatalog()
    const siteEmail = catalog.siteConfig.email.trim()
    if (siteEmail) return siteEmail
  } catch {
    // Fall through to ADMIN_EMAIL.
  }
  return process.env.ADMIN_EMAIL?.trim() || ''
}

export async function sendLeadNotification(lead: Lead, req: VercelRequest): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  if (!apiKey) return

  const to = await notificationRecipient()
  if (!to) return

  const from = process.env.LEAD_FROM_EMAIL?.trim() || 'onboarding@resend.dev'
  const origin = requestOrigin(req)
  const adminUrl = `${origin}/admin`
  const waNumber = whatsappNumber(lead.telefono)
  const waUrl = waNumber ? `https://wa.me/${waNumber}` : ''
  const interest = lead.listingTitle || lead.listingSlug || 'Consulta general'
  const message = lead.mensaje.trim() || 'Sin mensaje adicional.'
  const origen = displaySourceLabel(lead)

  const text = [
    'Nueva solicitud de visita',
    '',
    `Nombre: ${lead.nombre}`,
    `WhatsApp: ${lead.telefono}`,
    `Correo: ${lead.correo}`,
    `Propiedad de interés: ${interest}`,
    `Fecha de mudanza: ${formatMoveDate(lead.fechaMudanza)}`,
    `Origen: ${origen}`,
    `Mensaje: ${message}`,
    '',
    `Panel: ${adminUrl}`,
    waUrl ? `WhatsApp del prospecto: ${waUrl}` : '',
  ]
    .filter(Boolean)
    .join('\n')

  const html = `
    <div style="font-family:Georgia,serif;color:#111111;line-height:1.6;max-width:560px">
      <p style="letter-spacing:0.16em;text-transform:uppercase;font-size:11px;color:#5c5c57;margin:0 0 12px">Nueva solicitud</p>
      <h1 style="font-size:24px;margin:0 0 20px">${escapeHtml(lead.nombre)}</h1>
      <p style="margin:0 0 8px"><strong>WhatsApp:</strong> ${escapeHtml(lead.telefono)}</p>
      <p style="margin:0 0 8px"><strong>Correo:</strong> ${escapeHtml(lead.correo)}</p>
      <p style="margin:0 0 8px"><strong>Propiedad de interés:</strong> ${escapeHtml(interest)}</p>
      <p style="margin:0 0 8px"><strong>Fecha de mudanza:</strong> ${escapeHtml(formatMoveDate(lead.fechaMudanza))}</p>
      <p style="margin:0 0 8px"><strong>Origen:</strong> ${escapeHtml(origen)}</p>
      <p style="margin:16px 0 8px"><strong>Mensaje</strong></p>
      <p style="margin:0 0 24px">${escapeHtml(message)}</p>
      <p style="margin:0 0 8px"><a href="${escapeHtml(adminUrl)}" style="color:#111111">Abrir el panel /admin</a></p>
      ${waUrl ? `<p style="margin:0"><a href="${escapeHtml(waUrl)}" style="color:#111111">Escribir por WhatsApp</a></p>` : ''}
    </div>
  `.trim()

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: `Nueva solicitud: ${lead.nombre} · ${interest}`,
      html,
      text,
    }),
  })

  if (!response.ok) {
    throw new Error('No se pudo enviar el aviso por correo.')
  }
}
