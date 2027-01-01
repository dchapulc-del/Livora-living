// Copia manual de leads desde Vercel Blob hacia Upstash Redis.
// No corre sola: los leads restaurados en Redis tienen ids nuevos, así que una
// copia automática por id los duplicaría cuando Blob se reactive.
//
// Uso (con las variables de entorno de producción cargadas, sin imprimirlas):
//   node scripts/migrate-blob-leads-redis.mjs
//   node scripts/migrate-blob-leads-redis.mjs --apply
// Sin --apply solo muestra qué haría. Omite un lead si ya existe el mismo id,
// el mismo teléfono o el mismo correo, o si se borró a propósito en Redis.
import crypto from 'node:crypto'
import { get, list } from '@vercel/blob'

const apply = process.argv.includes('--apply')

const url = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').replace(/\/$/, '')
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || ''
const secret = process.env.ADMIN_SESSION_SECRET || ''
if (!url || !token || !secret) {
  console.error('Faltan KV_REST_API_URL / KV_REST_API_TOKEN o ADMIN_SESSION_SECRET.')
  process.exit(1)
}
if (!process.env.BLOB_READ_WRITE_TOKEN) {
  console.error('Falta BLOB_READ_WRITE_TOKEN.')
  process.exit(1)
}

async function pipeline(commands) {
  const response = await fetch(url + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
  })
  if (!response.ok) throw new Error('Upstash respondió ' + response.status)
  const rows = await response.json()
  return rows.map((row) => {
    if (row.error) throw new Error(row.error)
    return row.result
  })
}

function encryptionKey() {
  return crypto.scryptSync(secret, 'livora-leads-v1', 32)
}

function encrypt(lead) {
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

function decrypt(payload) {
  if (!payload || typeof payload !== 'object') return null
  if (payload.v !== 1 || payload.alg !== 'A256GCM' || !payload.iv || !payload.tag || !payload.data) {
    return payload.id ? payload : null
  }
  try {
    const decipher = crypto.createDecipheriv('aes-256-gcm', encryptionKey(), Buffer.from(payload.iv, 'base64'))
    decipher.setAuthTag(Buffer.from(payload.tag, 'base64'))
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(payload.data, 'base64')),
      decipher.final(),
    ]).toString('utf8')
    return JSON.parse(decrypted)
  } catch {
    return null
  }
}

function digitsOnly(value) {
  return String(value || '').replace(/\D/g, '')
}

function normalizeEmail(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
}

async function readBlobJson(pathname, fallbackUrl) {
  for (const access of ['private', 'public']) {
    try {
      const result = await get(pathname, { access, useCache: false })
      if (!result || result.statusCode !== 200 || !result.stream) continue
      const text = await new Response(result.stream).text()
      if (!text.trim()) continue
      return JSON.parse(text)
    } catch {
      // Try the other access mode, then the public URL fallback.
    }
  }
  if (!fallbackUrl) return null
  try {
    const response = await fetch(fallbackUrl, { cache: 'no-store' })
    if (!response.ok) return null
    return await response.json()
  } catch {
    return null
  }
}

async function listLeadBlobs() {
  const blobs = []
  let cursor
  do {
    const result = await list({ prefix: 'leads/', cursor, limit: 1000 })
    blobs.push(...result.blobs)
    cursor = result.hasMore ? result.cursor : undefined
  } while (cursor)
  return blobs
}

function parseHash(existing) {
  const rows = {}
  if (Array.isArray(existing)) {
    for (let i = 0; i + 1 < existing.length; i += 2) rows[String(existing[i])] = existing[i + 1]
  } else if (existing && typeof existing === 'object') {
    Object.assign(rows, existing)
  }
  return rows
}

const blobLeads = []
for (const blob of await listLeadBlobs()) {
  if (!blob.pathname.startsWith('leads/') || !blob.pathname.endsWith('.json')) continue
  const payload = await readBlobJson(blob.pathname, blob.url)
  const lead = decrypt(payload)
  if (lead?.id) blobLeads.push(lead)
}

const [existingRaw] = await pipeline([['HGETALL', 'livora:leads:v1']])
const existingRows = parseHash(existingRaw)
const existingIds = new Set(Object.keys(existingRows))
const existingPhones = new Set()
const existingEmails = new Set()
for (const value of Object.values(existingRows)) {
  const lead = decrypt(typeof value === 'string' ? JSON.parse(value) : value)
  if (!lead) continue
  const phone = digitsOnly(lead.telefono)
  const email = normalizeEmail(lead.correo)
  if (phone) existingPhones.add(phone)
  if (email) existingEmails.add(email)
}
const [deletedRaw] = await pipeline([['SMEMBERS', 'livora:leads:deleted:v1']])
const deleted = new Set(Array.isArray(deletedRaw) ? deletedRaw.map(String) : [])

let added = 0
for (const lead of blobLeads) {
  if (existingIds.has(lead.id)) {
    console.log('ya existe el id', lead.id)
    continue
  }
  if (deleted.has(lead.id)) {
    console.log('borrado a propósito, se omite', lead.id)
    continue
  }
  const phone = digitsOnly(lead.telefono)
  const email = normalizeEmail(lead.correo)
  if ((phone && existingPhones.has(phone)) || (email && existingEmails.has(email))) {
    console.log('ya existe el mismo contacto, se omite', lead.id)
    continue
  }
  if (apply) {
    await pipeline([['HSETNX', 'livora:leads:v1', lead.id, JSON.stringify(encrypt(lead))]])
    existingIds.add(lead.id)
    if (phone) existingPhones.add(phone)
    if (email) existingEmails.add(email)
  }
  added += 1
  console.log(apply ? 'copiado' : 'se copiaría', lead.id, lead.createdAt)
}
console.log((apply ? 'Copiados: ' : 'Por copiar: ') + added + ' de ' + blobLeads.length)
