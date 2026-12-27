import crypto from 'node:crypto'
import { del, list, put } from '@vercel/blob'
import { readBlobJson } from './blobJson.js'
import {
  normalizeAttributionFields,
  type LeadAttributionFields,
} from '../../src/lib/leadSource.js'

export const LEGACY_LEADS_PATH = 'livora-leads.json'
export const LEADS_PREFIX = 'leads/'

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
  notas: string
  fechaSeguimiento: string
} & LeadAttributionFields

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
  aceptaPrivacidad?: unknown
  privacyAccepted?: unknown
  website?: unknown
  company?: unknown
  utmSource?: unknown
  utmMedium?: unknown
  utmCampaign?: unknown
  utmContent?: unknown
  utm_source?: unknown
  utm_medium?: unknown
  utm_campaign?: unknown
  utm_content?: unknown
  referrer?: unknown
  landingPath?: unknown
  sourceLabel?: unknown
}

type EncryptedLeadBlob = {
  v: 1
  alg: 'A256GCM'
  iv: string
  tag: string
  data: string
}

type StoredLeadBlob = {
  url: string
  pathname: string
  lead: Lead
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const FOLLOW_UP_PATTERN = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2})?)?$/
const PLAZOS = new Set(['6', '9', '12', '18', '24'])
const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}\s.'’-]*$/u
const SPAM_PATTERN = /(https?:\/\/|www\.|\[url=|<a\s)/i

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function clip(value: string, max: number): string {
  return value.slice(0, max)
}

function digitsOnly(value: string): string {
  return value.replace(/\D/g, '')
}

function isTruthyFlag(value: unknown): boolean {
  if (value === true) return true
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase()
    return normalized === 'true' || normalized === '1' || normalized === 'on' || normalized === 'si' || normalized === 'sí'
  }
  return false
}

export function isLeadStatus(value: unknown): value is LeadStatus {
  return typeof value === 'string' && (LEAD_STATUSES as readonly string[]).includes(value)
}

export function normalizeFollowUpDate(value: unknown): string | null {
  const raw = asString(value)
  if (!raw) return ''
  if (!FOLLOW_UP_PATTERN.test(raw)) return null
  return raw.length > 16 ? raw.slice(0, 16) : raw
}

export function normalizeLeadNotes(value: unknown): string {
  return clip(asString(value), 2000)
}

export function isSpamSubmission(input: LeadInput): boolean {
  return Boolean(asString(input.website) || asString(input.company))
}

export function hasPrivacyConsent(input: LeadInput): boolean {
  return isTruthyFlag(input.aceptaPrivacidad) || isTruthyFlag(input.privacyAccepted)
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
  const notas = normalizeLeadNotes((input as Partial<Lead>).notas)
  const fechaSeguimiento = normalizeFollowUpDate((input as Partial<Lead>).fechaSeguimiento) ?? ''
  const attribution = normalizeAttributionFields(input as Partial<Lead> & LeadInput)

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
    notas,
    fechaSeguimiento,
    ...attribution,
  }
}

export function validateLeadInput(input: LeadInput): {
  lead?: Omit<Lead, 'id' | 'createdAt' | 'status' | 'notas' | 'fechaSeguimiento'>
  error?: string
} {
  const attribution = normalizeAttributionFields(input)
  const nombre = asString(input.nombre)
  const telefono = asString(input.telefono) || asString(input.whatsapp)
  const correo = asString(input.correo).toLowerCase()
  const fechaMudanza = asString(input.fechaMudanza) || asString(input.mudanza)
  const plazo = asString(input.plazo) || '12'
  const mensaje = asString(input.mensaje)
  const listingSlug = asString(input.listingSlug)
  const listingTitle = asString(input.listingTitle)
  const sourcePath = asString(input.sourcePath)

  if (!hasPrivacyConsent(input)) {
    return { error: 'Debes aceptar el Aviso de privacidad para enviar tu solicitud.' }
  }
  if (!nombre || !correo || !telefono || !fechaMudanza) {
    return { error: 'Completa nombre, correo, WhatsApp y fecha estimada de mudanza.' }
  }
  if (nombre.length < 2 || nombre.length > 120) {
    return { error: 'Escribe un nombre válido.' }
  }
  if (!NAME_PATTERN.test(nombre) || SPAM_PATTERN.test(nombre)) {
    return { error: 'Escribe un nombre válido.' }
  }
  if (!EMAIL_PATTERN.test(correo) || correo.length > 160) {
    return { error: 'Escribe un correo válido.' }
  }
  const phoneDigits = digitsOnly(telefono)
  if (phoneDigits.length < 8 || phoneDigits.length > 15 || telefono.length > 40) {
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
  if (listingSlug.length > 80 || listingTitle.length > 160) {
    return { error: 'La propiedad indicada no es válida.' }
  }
  if (sourcePath && (!sourcePath.startsWith('/') || sourcePath.length > 300 || SPAM_PATTERN.test(sourcePath))) {
    return { error: 'No se pudo validar el origen de la solicitud.' }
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
      ...attribution,
    },
  }
}

function encryptionSecret(): string {
  return process.env.ADMIN_SESSION_SECRET ?? ''
}

function encryptionKey(): Buffer {
  const secret = encryptionSecret()
  if (!secret) {
    throw new Error('ADMIN_SESSION_SECRET no está configurado.')
  }
  return crypto.scryptSync(secret, 'livora-leads-v1', 32)
}

export function encryptLeadPayload(lead: Lead): EncryptedLeadBlob {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', encryptionKey(), iv)
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(lead), 'utf8'), cipher.final()])
  return {
    v: 1,
    alg: 'A256GCM',
    iv: iv.toString('base64'),
    tag: cipher.getAuthTag().toString('base64'),
    data: encrypted.toString('base64'),
  }
}

export function decryptLeadPayload(payload: unknown): Lead | null {
  if (!payload || typeof payload !== 'object') return null
  const envelope = payload as Partial<EncryptedLeadBlob>
  if (envelope.v !== 1 || envelope.alg !== 'A256GCM' || !envelope.iv || !envelope.tag || !envelope.data) {
    return normalizeLead(payload as Partial<Lead>)
  }
  if (!encryptionSecret()) return null

  try {
    const decipher = crypto.createDecipheriv('aes-256-gcm', encryptionKey(), Buffer.from(envelope.iv, 'base64'))
    decipher.setAuthTag(Buffer.from(envelope.tag, 'base64'))
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(envelope.data, 'base64')),
      decipher.final(),
    ]).toString('utf8')
    return normalizeLead(JSON.parse(decrypted) as Partial<Lead>)
  } catch {
    return null
  }
}

function normalizeLeads(input: unknown): Lead[] {
  const source = Array.isArray(input)
    ? input
    : Array.isArray((input as { leads?: unknown })?.leads)
      ? (input as { leads: unknown[] }).leads
      : []

  return source
    .map((item) => normalizeLead((item ?? {}) as Partial<Lead>))
    .filter((item): item is Lead => item !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

function sortLeads(leads: Lead[]): Lead[] {
  return [...leads].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

function uniqueLeads(leads: Lead[]): Lead[] {
  const seen = new Set<string>()
  const unique: Lead[] = []
  for (const lead of sortLeads(leads)) {
    if (seen.has(lead.id)) continue
    seen.add(lead.id)
    unique.push(lead)
  }
  return unique
}

async function listBlobs(prefix: string): Promise<Array<{ url: string; pathname: string }>> {
  const blobs: Array<{ url: string; pathname: string }> = []
  let cursor: string | undefined

  do {
    const result = await list({ prefix, cursor, limit: 1000 })
    for (const blob of result.blobs) {
      blobs.push({ url: blob.url, pathname: blob.pathname })
    }
    cursor = result.hasMore ? result.cursor : undefined
  } while (cursor)

  return blobs
}

async function fetchJson(pathname: string, url?: string): Promise<unknown> {
  return readBlobJson(pathname, url)
}

function leadPathname(id: string): string {
  return `${LEADS_PREFIX}${id}.json`
}

async function writeLeadBlob(lead: Lead, pathname = leadPathname(lead.id), overwrite = false): Promise<void> {
  const payload = JSON.stringify(encryptLeadPayload(lead))
  const options = {
    allowOverwrite: overwrite,
    contentType: 'application/json',
    addRandomSuffix: !overwrite,
  } as const

  try {
    await put(pathname, payload, { ...options, access: 'private' })
  } catch {
    // Keep the lead even if the store rejects private writes.
    await put(pathname, payload, { ...options, access: 'public' })
  }
}

async function readLegacyLeads(): Promise<{ url: string; leads: Lead[] } | null> {
  const blobs = await listBlobs(LEGACY_LEADS_PATH)
  const blob = blobs.find((item) => item.pathname === LEGACY_LEADS_PATH) ?? blobs[0]
  if (!blob?.url || blob.pathname !== LEGACY_LEADS_PATH) return null
  const payload = await fetchJson(blob.pathname, blob.url)
  if (!payload) return { url: blob.url, leads: [] }
  return { url: blob.url, leads: normalizeLeads(payload) }
}

async function readIndividualLeadBlobs(): Promise<StoredLeadBlob[]> {
  const blobs = await listBlobs(LEADS_PREFIX)
  const stored: StoredLeadBlob[] = []

  for (const blob of blobs) {
    if (!blob.pathname.startsWith(LEADS_PREFIX) || !blob.pathname.endsWith('.json')) continue
    try {
      const payload = await fetchJson(blob.pathname, blob.url)
      const lead = decryptLeadPayload(payload)
      if (!lead) continue
      stored.push({ url: blob.url, pathname: blob.pathname, lead })
    } catch {
      // Skip unreadable blobs so one damaged file does not hide the rest.
    }
  }

  return stored
}

async function migrateLegacyLeads(existing: StoredLeadBlob[]): Promise<Lead[]> {
  const legacy = await readLegacyLeads()
  if (!legacy) return uniqueLeads(existing.map((item) => item.lead))

  const known = new Set(existing.map((item) => item.lead.id))
  const migrated: Lead[] = existing.map((item) => item.lead)

  if (encryptionSecret()) {
    for (const lead of legacy.leads) {
      if (known.has(lead.id)) continue
      await writeLeadBlob(lead)
      known.add(lead.id)
      migrated.push(lead)
    }
    try {
      await del(legacy.url)
    } catch {
      // Keep serving migrated leads even if the legacy file cannot be deleted yet.
    }
  } else {
    for (const lead of legacy.leads) {
      if (known.has(lead.id)) continue
      migrated.push(lead)
    }
  }

  return uniqueLeads(migrated)
}

export async function readLeads(): Promise<Lead[]> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return []
  }

  try {
    const stored = await readIndividualLeadBlobs()
    return migrateLegacyLeads(stored)
  } catch {
    try {
      const legacy = await readLegacyLeads()
      return legacy?.leads ?? []
    } catch {
      return []
    }
  }
}

async function findLeadBlob(id: string): Promise<StoredLeadBlob | null> {
  const stored = await readIndividualLeadBlobs()
  const match = stored.find((item) => item.lead.id === id)
  if (match) return match

  const legacy = await readLegacyLeads()
  const legacyLead = legacy?.leads.find((lead) => lead.id === id)
  if (!legacyLead) return null

  if (encryptionSecret()) {
    await writeLeadBlob(legacyLead)
    const refreshed = (await readIndividualLeadBlobs()).find((item) => item.lead.id === id)
    if (refreshed) return refreshed
  }

  return {
    url: legacy?.url ?? '',
    pathname: LEGACY_LEADS_PATH,
    lead: legacyLead,
  }
}

export async function appendLead(input: LeadInput): Promise<Lead> {
  const parsed = validateLeadInput(input)
  if (!parsed.lead) {
    throw new Error(parsed.error || 'No se pudo validar la solicitud.')
  }
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error('El almacenamiento de Vercel Blob no está configurado.')
  }

  const lead: Lead = {
    ...parsed.lead,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    status: 'nuevo',
    notas: '',
    fechaSeguimiento: '',
  }

  await writeLeadBlob(lead)
  return lead
}

export type LeadPatch = {
  status?: LeadStatus
  notas?: string
  fechaSeguimiento?: string
}

export async function updateLead(id: string, patch: LeadPatch): Promise<Lead[]> {
  const current = await findLeadBlob(id)
  if (!current) {
    throw new Error('No encontramos esa solicitud.')
  }

  const updated: Lead = {
    ...current.lead,
    status: patch.status ?? current.lead.status,
    notas: patch.notas !== undefined ? normalizeLeadNotes(patch.notas) : current.lead.notas,
    fechaSeguimiento:
      patch.fechaSeguimiento !== undefined
        ? (normalizeFollowUpDate(patch.fechaSeguimiento) ?? current.lead.fechaSeguimiento)
        : current.lead.fechaSeguimiento,
  }
  if (current.pathname === LEGACY_LEADS_PATH) {
    await writeLeadBlob(updated)
    await migrateLegacyLeads(await readIndividualLeadBlobs())
  } else {
    await writeLeadBlob(updated, current.pathname, true)
  }
  return readLeads()
}

export async function updateLeadStatus(id: string, status: LeadStatus): Promise<Lead[]> {
  return updateLead(id, { status })
}

export async function deleteLeadById(id: string): Promise<Lead[]> {
  const current = await findLeadBlob(id)
  if (!current) {
    throw new Error('No encontramos esa solicitud.')
  }

  if (current.pathname === LEGACY_LEADS_PATH) {
    const remaining = (await readLeads()).filter((lead) => lead.id !== id)
    if (encryptionSecret()) {
      for (const lead of remaining) {
        const existing = (await readIndividualLeadBlobs()).some((item) => item.lead.id === lead.id)
        if (!existing) await writeLeadBlob(lead)
      }
      const legacy = await readLegacyLeads()
      if (legacy?.url) {
        try {
          await del(legacy.url)
        } catch {
          // Ignore cleanup errors after the remaining leads were migrated.
        }
      }
    }
    return readLeads()
  }

  await del(current.url)
  return readLeads()
}
