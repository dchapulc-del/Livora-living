import crypto from 'node:crypto'
import { mkdir, readdir, readFile, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { del, list, put } from '@vercel/blob'
import { readBlobJson } from './blobJson.js'
import {
  REDIS_LEADS_DELETED_KEY,
  REDIS_LEADS_KEY,
  REDIS_LEADS_MIGRATED_KEY,
  redisExists,
  redisHashDelete,
  redisHashGetAll,
  redisHashSet,
  redisHashSetIfAbsent,
  redisSetAdd,
  redisSetJson,
  redisSetMembers,
  redisStoreConfigured,
} from './redisStore.js'
import {
  clipAttribution,
  normalizeAttributionFields,
  ATTRIBUTION_LIMITS,
  type LeadAttributionFields,
} from '../../src/lib/leadSource.js'

export const LEGACY_LEADS_PATH = 'livora-leads.json'
export const LEADS_PREFIX = 'leads/'

export const LEAD_STATUSES = ['nuevo', 'contactado', 'visita_agendada', 'cerrado', 'descartado'] as const

export const ADMIN_LEAD_SOURCES = [
  'WhatsApp',
  'Facebook Messenger',
  'Llamada',
  'Referido',
  'Sitio web',
  'Otro',
] as const

export type LeadStatus = (typeof LEAD_STATUSES)[number]
export type AdminLeadSource = (typeof ADMIN_LEAD_SOURCES)[number]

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

export type AdminLeadInput = LeadInput & {
  name?: unknown
  phone?: unknown
  email?: unknown
  moveInDate?: unknown
  propertySlug?: unknown
  propertyName?: unknown
  source?: unknown
  channel?: unknown
  status?: unknown
  followUpDate?: unknown
  notes?: unknown
  notas?: unknown
  fechaSeguimiento?: unknown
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
const MOVE_IN_TEXT_PATTERN = /^[\p{L}\p{M}\p{N}\s.,/'’\-–—]+$/u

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

function firstString(...values: unknown[]): string {
  for (const value of values) {
    const text = asString(value)
    if (text) return text
  }
  return ''
}

function isValidIsoDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === (month ?? 1) - 1 &&
    date.getUTCDate() === day
  )
}

export function isLeadStatus(value: unknown): value is LeadStatus {
  return typeof value === 'string' && (LEAD_STATUSES as readonly string[]).includes(value)
}

export function isAdminLeadSource(value: unknown): value is AdminLeadSource {
  return typeof value === 'string' && (ADMIN_LEAD_SOURCES as readonly string[]).includes(value)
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

function normalizeStoredPlazo(value: unknown): string {
  const plazo = clip(asString(value), 8)
  if (!plazo) return ''
  return PLAZOS.has(plazo) ? plazo : '12'
}

export function normalizeLead(input: Partial<Lead> | LeadInput): Lead | null {
  const nombre = clip(asString(input.nombre), 120)
  const telefono = clip(asString(input.telefono) || asString((input as LeadInput).whatsapp), 40)
  const correo = clip(asString(input.correo).toLowerCase(), 160)
  const fechaMudanza = clip(asString(input.fechaMudanza) || asString((input as LeadInput).mudanza), 80)
  const plazo = normalizeStoredPlazo(input.plazo)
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
  const attribution = normalizeAttributionFields(input as Partial<Lead> & LeadInput, { deriveLabel: false })

  if (!id || !nombre) return null

  return {
    id,
    createdAt: createdAt || new Date().toISOString(),
    nombre,
    telefono,
    correo,
    fechaMudanza,
    plazo,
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

function normalizeAdminSource(value: unknown): string {
  const raw = clipAttribution(asString(value), ATTRIBUTION_LIMITS.sourceLabel)
  if (!raw) return 'Manual'
  const known = ADMIN_LEAD_SOURCES.find((item) => item.toLowerCase() === raw.toLowerCase())
  return known ?? raw
}

function normalizeAdminMoveInDate(value: unknown): { date?: string; error?: string } {
  const raw = asString(value)
  if (!raw) return { date: '' }
  if (raw.length > 80) {
    return { error: 'La fecha estimada de mudanza es demasiado larga.' }
  }
  if (DATE_PATTERN.test(raw)) {
    if (!isValidIsoDate(raw)) return { error: 'Usa una fecha estimada de mudanza válida.' }
    return { date: raw }
  }
  if (!MOVE_IN_TEXT_PATTERN.test(raw)) {
    return { error: 'Usa una fecha o un texto corto para la mudanza.' }
  }
  return { date: clip(raw, 80) }
}

export function validateAdminLeadInput(input: AdminLeadInput): {
  lead?: Omit<Lead, 'id' | 'createdAt'>
  error?: string
} {
  const nombre = firstString(input.nombre, input.name)
  const telefono = firstString(input.telefono, input.phone, input.whatsapp)
  const correo = firstString(input.correo, input.email).toLowerCase()
  const notas = normalizeLeadNotes(firstString(input.notas, input.notes))
  const mensaje = clip(asString(input.mensaje), 2000)
  const listingSlug = clip(firstString(input.listingSlug, input.propertySlug), 80)
  const listingTitle = clip(firstString(input.listingTitle, input.propertyName), 160)
  const source = normalizeAdminSource(firstString(input.source, input.channel, input.sourceLabel))
  const statusValue = input.status === undefined || input.status === '' ? 'nuevo' : input.status
  const followUpRaw = input.fechaSeguimiento !== undefined ? input.fechaSeguimiento : input.followUpDate
  const plazoRaw = asString(input.plazo)

  if (!nombre) {
    return { error: 'Escribe el nombre del prospecto.' }
  }
  if (nombre.length < 2 || nombre.length > 120) {
    return { error: 'Escribe un nombre válido.' }
  }
  if (!telefono && !correo && !notas) {
    return { error: 'Agrega un teléfono, un correo o notas de contacto.' }
  }
  if (correo && (!EMAIL_PATTERN.test(correo) || correo.length > 160)) {
    return { error: 'Escribe un correo válido.' }
  }
  if (telefono.length > 40) {
    return { error: 'El teléfono es demasiado largo.' }
  }
  if (!isLeadStatus(statusValue)) {
    return { error: 'Elige un estatus válido.' }
  }
  if (listingSlug.length > 80 || listingTitle.length > 160) {
    return { error: 'La propiedad indicada no es válida.' }
  }
  if (plazoRaw && !PLAZOS.has(plazoRaw)) {
    return { error: 'Elige un plazo de estancia válido.' }
  }

  const moveIn = normalizeAdminMoveInDate(firstString(input.fechaMudanza, input.moveInDate, input.mudanza))
  if (moveIn.error) return { error: moveIn.error }

  const fechaSeguimiento = followUpRaw === undefined ? '' : normalizeFollowUpDate(followUpRaw)
  if (fechaSeguimiento === null) {
    return { error: 'Usa una fecha de seguimiento válida.' }
  }

  const fromListing = Boolean(listingSlug || listingTitle)
  const attribution = normalizeAttributionFields(
    {
      sourceLabel: source,
      utmSource: source,
      utmMedium: 'manual',
      landingPath: '/admin',
    },
    { deriveLabel: false },
  )

  return {
    lead: {
      nombre: clip(nombre, 120),
      telefono: clip(telefono, 40),
      correo: clip(correo, 160),
      fechaMudanza: moveIn.date ?? '',
      plazo: plazoRaw,
      mensaje,
      listingSlug,
      listingTitle: listingTitle || (fromListing ? listingSlug : 'Consulta general'),
      sourcePath: '/admin',
      status: statusValue,
      notas,
      fechaSeguimiento,
      ...attribution,
      sourceLabel: source,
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

function localDataDir(): string {
  return process.env.LIVORA_LOCAL_DATA_DIR?.trim() ?? ''
}

export function usingLocalLeadStore(): boolean {
  return Boolean(localDataDir()) && !process.env.BLOB_READ_WRITE_TOKEN
}

export function leadStorageConfigured(): boolean {
  return redisStoreConfigured() || Boolean(process.env.BLOB_READ_WRITE_TOKEN) || usingLocalLeadStore()
}

function localLeadsDir(): string {
  return path.join(localDataDir(), 'leads')
}

function localLeadPath(id: string): string {
  return path.join(localLeadsDir(), `${id}.json`)
}

async function writeLocalLead(lead: Lead): Promise<void> {
  await mkdir(localLeadsDir(), { recursive: true })
  await writeFile(localLeadPath(lead.id), JSON.stringify(encryptLeadPayload(lead)), 'utf8')
}

async function readLocalLeadFile(filePath: string): Promise<Lead | null> {
  try {
    const payload = JSON.parse(await readFile(filePath, 'utf8')) as unknown
    return decryptLeadPayload(payload)
  } catch {
    return null
  }
}

async function readLocalLeads(): Promise<StoredLeadBlob[]> {
  if (!usingLocalLeadStore()) return []
  try {
    const files = await readdir(localLeadsDir())
    const stored: StoredLeadBlob[] = []
    for (const file of files) {
      if (!file.endsWith('.json')) continue
      const pathname = path.join(localLeadsDir(), file)
      const lead = await readLocalLeadFile(pathname)
      if (!lead) continue
      stored.push({ url: pathname, pathname, lead })
    }
    return stored
  } catch {
    return []
  }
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
  if (usingLocalLeadStore()) {
    await writeLocalLead(lead)
    return
  }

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
  if (usingLocalLeadStore()) return readLocalLeads()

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

function leadStorageReady(): boolean {
  return redisStoreConfigured() || Boolean(process.env.BLOB_READ_WRITE_TOKEN) || usingLocalLeadStore()
}

function usingRedisLeadStore(): boolean {
  return redisStoreConfigured() && !usingLocalLeadStore()
}

/**
 * Leads en Upstash Redis (hash livora:leads:v1, un campo por lead, cifrado igual que en Blob).
 * Blob queda como respaldo: si vuelve a estar disponible se copia una sola vez a Redis,
 * sin pisar cambios hechos en Redis y sin revivir leads borrados.
 */
async function readRedisLeads(): Promise<Lead[]> {
  const rows = await redisHashGetAll(REDIS_LEADS_KEY)
  const leads: Lead[] = []
  for (const text of Object.values(rows)) {
    try {
      const lead = decryptLeadPayload(JSON.parse(text) as unknown)
      if (lead) leads.push(lead)
    } catch {
      // Un registro dañado no debe ocultar los demás.
    }
  }
  return leads
}

async function writeRedisLead(lead: Lead): Promise<void> {
  await redisHashSet(REDIS_LEADS_KEY, lead.id, encryptLeadPayload(lead))
}

async function migrateBlobLeadsToRedis(): Promise<void> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return
  try {
    if (await redisExists(REDIS_LEADS_MIGRATED_KEY)) return
  } catch {
    return
  }

  let blobLeads: Lead[]
  try {
    const stored = await readIndividualLeadBlobs()
    blobLeads = await migrateLegacyLeads(stored)
  } catch {
    // Blob pausado: se reintenta en una lectura futura.
    return
  }

  try {
    const deleted = await redisSetMembers(REDIS_LEADS_DELETED_KEY)
    for (const lead of blobLeads) {
      if (deleted.has(lead.id)) continue
      await redisHashSetIfAbsent(REDIS_LEADS_KEY, lead.id, encryptLeadPayload(lead))
    }
    await redisSetJson(REDIS_LEADS_MIGRATED_KEY, { at: new Date().toISOString(), count: blobLeads.length })
  } catch {
    // Si Redis falla a medias, la siguiente lectura vuelve a intentar.
  }
}

async function readLeadsFromRedis(): Promise<Lead[]> {
  await migrateBlobLeadsToRedis()
  const deleted = await redisSetMembers(REDIS_LEADS_DELETED_KEY)
  return uniqueLeads((await readRedisLeads()).filter((lead) => !deleted.has(lead.id)))
}

export async function readLeads(): Promise<Lead[]> {
  if (!leadStorageReady()) {
    return []
  }

  if (usingLocalLeadStore()) {
    const stored = await readLocalLeads()
    return uniqueLeads(stored.map((item) => item.lead))
  }

  if (usingRedisLeadStore()) {
    return readLeadsFromRedis()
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

  if (usingLocalLeadStore()) return null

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
  if (!leadStorageReady()) {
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

  if (usingRedisLeadStore()) {
    await writeRedisLead(lead)
  } else {
    await writeLeadBlob(lead)
  }
  return lead
}

export async function createManualLead(input: AdminLeadInput): Promise<Lead> {
  const parsed = validateAdminLeadInput(input)
  if (!parsed.lead) {
    throw new Error(parsed.error || 'No se pudo validar el lead.')
  }
  if (!leadStorageReady()) {
    throw new Error('El almacenamiento de Vercel Blob no está configurado.')
  }

  const lead: Lead = {
    ...parsed.lead,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  }

  if (usingRedisLeadStore()) {
    await writeRedisLead(lead)
  } else {
    await writeLeadBlob(lead)
  }
  return lead
}

export type LeadPatch = {
  status?: LeadStatus
  notas?: string
  fechaSeguimiento?: string
}

export async function updateLead(id: string, patch: LeadPatch): Promise<Lead[]> {
  if (usingRedisLeadStore()) {
    const current = (await readLeadsFromRedis()).find((lead) => lead.id === id)
    if (!current) {
      throw new Error('No encontramos esa solicitud.')
    }
    await writeRedisLead({
      ...current,
      status: patch.status ?? current.status,
      notas: patch.notas !== undefined ? normalizeLeadNotes(patch.notas) : current.notas,
      fechaSeguimiento:
        patch.fechaSeguimiento !== undefined
          ? (normalizeFollowUpDate(patch.fechaSeguimiento) ?? current.fechaSeguimiento)
          : current.fechaSeguimiento,
    })
    return readLeads()
  }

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
  if (usingRedisLeadStore()) {
    const current = (await readLeadsFromRedis()).find((lead) => lead.id === id)
    if (!current) {
      throw new Error('No encontramos esa solicitud.')
    }
    // Se marca como borrado para que una copia posterior desde Blob no lo reviva.
    await redisSetAdd(REDIS_LEADS_DELETED_KEY, id)
    await redisHashDelete(REDIS_LEADS_KEY, id)
    return readLeads()
  }

  const current = await findLeadBlob(id)
  if (!current) {
    throw new Error('No encontramos esa solicitud.')
  }

  if (usingLocalLeadStore()) {
    await unlink(current.pathname)
    return readLeads()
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
