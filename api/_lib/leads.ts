import { list, put } from '@vercel/blob'

export const LEADS_PATH = 'livora-leads.json'

export const LEAD_STATUSES = ['nuevo', 'contactado', 'visita_agendada', 'cerrado', 'descartado'] as const

export type LeadStatus = (typeof LEAD_STATUSES)[number]

export type Lead = {
  id: string
  createdAt: string
  nombre: string
  telefono: string
  correo: string
  fechaMudanza: string
  plazo: string
  mensaje: string
  listingSlug: string
  listingTitle: string
  sourcePath: string
  status: LeadStatus
}

export type LeadInput = {
  nombre?: unknown
  telefono?: unknown
  whatsapp?: unknown
  correo?: unknown
  fechaMudanza?: unknown
  mudanza?: unknown
  plazo?: unknown
  mensaje?: unknown
  listingSlug?: unknown
  listingTitle?: unknown
  sourcePath?: unknown
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const PLAZOS = new Set(['6', '9', '12', '18', '24'])

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function clip(value: string, max: number): string {
  return value.slice(0, max)
}

function digitsOnly(value: string): string {
  return value.replace(/\D/g, '')
}

export function isLeadStatus(value: unknown): value is LeadStatus {
  return typeof value === 'string' && (LEAD_STATUSES as readonly string[]).includes(value)
}

export function normalizeLead(input: Partial<Lead> | LeadInput): Lead | null {
  const nombre = clip(asString(input.nombre), 120)
  const telefono = clip(asString(input.telefono) || asString((input as LeadInput).whatsapp), 40)
  const correo = clip(asString(input.correo).toLowerCase(), 160)
  const fechaMudanza = clip(asString(input.fechaMudanza) || asString((input as LeadInput).mudanza), 10)
  const plazo = clip(asString(input.plazo) || '12', 8)
  const mensaje = clip(asString(input.mensaje), 2000)
  const listingSlug = clip(asString(input.listingSlug), 80)
  const listingTitle = clip(asString(input.listingTitle), 160)
  const sourcePath = clip(asString(input.sourcePath), 300)
  const incomingStatus = (input as Partial<Lead>).status
  const status = isLeadStatus(incomingStatus) ? incomingStatus : 'nuevo'
  const id = clip(asString((input as Partial<Lead>).id), 80)
  const createdAt = asString((input as Partial<Lead>).createdAt)

  if (!id || !nombre || !telefono || !correo) return null

  return {
    id,
    createdAt: createdAt || new Date().toISOString(),
    nombre,
    telefono,
    correo,
    fechaMudanza,
    plazo: PLAZOS.has(plazo) ? plazo : '12',
    mensaje,
    listingSlug,
    listingTitle: listingTitle || (listingSlug ? listingSlug : 'Consulta general'),
    sourcePath: sourcePath.startsWith('/') ? sourcePath : '/agendar',
    status,
  }
}

export function validateLeadInput(input: LeadInput): { lead?: Omit<Lead, 'id' | 'createdAt' | 'status'>; error?: string } {
  const nombre = asString(input.nombre)
  const telefono = asString(input.telefono) || asString(input.whatsapp)
  const correo = asString(input.correo).toLowerCase()
  const fechaMudanza = asString(input.fechaMudanza) || asString(input.mudanza)
  const plazo = asString(input.plazo) || '12'
  const mensaje = asString(input.mensaje)
  const listingSlug = asString(input.listingSlug)
  const listingTitle = asString(input.listingTitle)
  const sourcePath = asString(input.sourcePath)

  if (!nombre || !correo || !telefono || !fechaMudanza) {
    return { error: 'Completa nombre, correo, WhatsApp y fecha estimada de mudanza.' }
  }
  if (nombre.length > 120) {
    return { error: 'El nombre es demasiado largo.' }
  }
  if (!EMAIL_PATTERN.test(correo) || correo.length > 160) {
    return { error: 'Escribe un correo válido.' }
  }
  const phoneDigits = digitsOnly(telefono)
  if (phoneDigits.length < 8 || phoneDigits.length > 15) {
    return { error: 'Escribe un número de WhatsApp válido.' }
  }
  if (!DATE_PATTERN.test(fechaMudanza)) {
    return { error: 'Elige una fecha estimada de mudanza válida.' }
  }
  if (!PLAZOS.has(plazo)) {
    return { error: 'Elige un plazo de estancia válido.' }
  }
  if (mensaje.length > 2000) {
    return { error: 'El mensaje es demasiado largo.' }
  }

  const fromListing = Boolean(listingSlug || listingTitle)
  return {
    lead: {
      nombre: clip(nombre, 120),
      telefono: clip(telefono, 40),
      correo: clip(correo, 160),
      fechaMudanza,
      plazo,
      mensaje: clip(mensaje, 2000),
      listingSlug: clip(listingSlug, 80),
      listingTitle: clip(listingTitle, 160) || (fromListing ? listingSlug : 'Consulta general'),
      sourcePath: sourcePath.startsWith('/') ? clip(sourcePath, 300) : '/agendar',
    },
  }
}

function normalizeLeads(input: unknown): Lead[] {
  const source = Array.isArray(input)
    ? input
    : Array.isArray((input as { leads?: unknown })?.leads)
      ? ((input as { leads: unknown[] }).leads)
      : []

  return source
    .map((item) => normalizeLead((item ?? {}) as Partial<Lead>))
    .filter((item): item is Lead => item !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function readLeads(): Promise<Lead[]> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return []
  }

  try {
    const { blobs } = await list({ prefix: LEADS_PATH })
    const blob = blobs.find((item) => item.pathname === LEADS_PATH) ?? blobs[0]
    if (!blob?.url) return []
    const response = await fetch(blob.url, { cache: 'no-store' })
    if (!response.ok) return []
    return normalizeLeads(await response.json())
  } catch {
    return []
  }
}

export async function writeLeads(leads: Lead[]): Promise<Lead[]> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error('El almacenamiento de Vercel Blob no está configurado.')
  }

  const normalized = normalizeLeads(leads)
  await put(LEADS_PATH, JSON.stringify({ leads: normalized }), {
    access: 'public',
    allowOverwrite: true,
    contentType: 'application/json',
    addRandomSuffix: false,
  })
  return normalized
}

export async function appendLead(input: LeadInput): Promise<Lead> {
  const parsed = validateLeadInput(input)
  if (!parsed.lead) {
    throw new Error(parsed.error || 'No se pudo validar la solicitud.')
  }

  const lead: Lead = {
    ...parsed.lead,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    status: 'nuevo',
  }

  const current = await readLeads()
  await writeLeads([lead, ...current])
  return lead
}
