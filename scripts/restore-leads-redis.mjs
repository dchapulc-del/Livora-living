// Restaura leads desde un respaldo de GET /api/admin/leads hacia Upstash Redis.
// Uso (con las variables de entorno de producción cargadas, sin imprimirlas):
//   node scripts/restore-leads-redis.mjs /workspace/livora-backup-2027-01-01/admin-leads-snapshot-2026-12-31-2157.json [--apply]
// Sin --apply solo muestra qué haría. Nunca pisa un lead que ya exista en Redis.
import crypto from 'node:crypto'
import { readFile } from 'node:fs/promises'

const [file, flag] = process.argv.slice(2)
if (!file) {
  console.error('Falta la ruta del respaldo.')
  process.exit(1)
}
const apply = flag === '--apply'

const url = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '').replace(/\/$/, '')
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || ''
const secret = process.env.ADMIN_SESSION_SECRET || ''
if (!url || !token || !secret) {
  console.error('Faltan KV_REST_API_URL / KV_REST_API_TOKEN o ADMIN_SESSION_SECRET.')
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

function encrypt(lead) {
  const key = crypto.scryptSync(secret, 'livora-leads-v1', 32)
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv)
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(lead), 'utf8'), cipher.final()])
  return {
    v: 1,
    alg: 'A256GCM',
    iv: iv.toString('base64'),
    tag: cipher.getAuthTag().toString('base64'),
    data: encrypted.toString('base64'),
  }
}

const backup = JSON.parse(await readFile(file, 'utf8'))
const leads = Array.isArray(backup) ? backup : backup.leads || []
const [existing] = await pipeline([['HGETALL', 'livora:leads:v1']])
const existingIds = new Set()
if (Array.isArray(existing)) {
  for (let i = 0; i < existing.length; i += 2) existingIds.add(String(existing[i]))
} else if (existing && typeof existing === 'object') {
  for (const id of Object.keys(existing)) existingIds.add(id)
}
const [deletedRaw] = await pipeline([['SMEMBERS', 'livora:leads:deleted:v1']])
const deleted = new Set(Array.isArray(deletedRaw) ? deletedRaw.map(String) : [])

let added = 0
for (const lead of leads) {
  if (!lead || !lead.id) continue
  if (existingIds.has(lead.id)) {
    console.log('ya existe', lead.id)
    continue
  }
  if (deleted.has(lead.id)) {
    console.log('borrado a propósito, se omite', lead.id)
    continue
  }
  if (apply) await pipeline([['HSETNX', 'livora:leads:v1', lead.id, JSON.stringify(encrypt(lead))]])
  added += 1
  console.log(apply ? 'restaurado' : 'se restauraría', lead.id, lead.createdAt)
}
console.log((apply ? 'Restaurados: ' : 'Por restaurar: ') + added + ' de ' + leads.length)
