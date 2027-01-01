import { redisConfigured, redisPipeline } from './upstashRedis.js'

/**
 * Almacén principal en Upstash Redis (ya conectado al proyecto, plan gratis).
 * Se usa en lugar de Vercel Blob mientras el store de Blob está pausado y para
 * no gastar Advanced Operations (list/put) de Blob.
 */

export const REDIS_CATALOG_KEY = 'livora:catalog:v1'
export const REDIS_LEADS_KEY = 'livora:leads:v1'
export const REDIS_LEADS_DELETED_KEY = 'livora:leads:deleted:v1'
export const REDIS_LEADS_MIGRATED_KEY = 'livora:leads:blob-migrated:v1'

export function redisStoreConfigured(): boolean {
  return redisConfigured()
}

function asText(value: unknown): string | null {
  if (value === null || value === undefined) return null
  return typeof value === 'string' ? value : JSON.stringify(value)
}

export async function redisGetJson(key: string): Promise<unknown> {
  const [value] = await redisPipeline([['GET', key]])
  const text = asText(value)
  if (!text) return null
  return JSON.parse(text) as unknown
}

export async function redisSetJson(key: string, value: unknown): Promise<void> {
  await redisPipeline([['SET', key, JSON.stringify(value)]])
}

export async function redisExists(key: string): Promise<boolean> {
  const [value] = await redisPipeline([['EXISTS', key]])
  return Number(value) > 0
}

export async function redisHashGetAll(key: string): Promise<Record<string, string>> {
  const [value] = await redisPipeline([['HGETALL', key]])
  const out: Record<string, string> = {}
  if (Array.isArray(value)) {
    for (let index = 0; index + 1 < value.length; index += 2) {
      const text = asText(value[index + 1])
      if (text !== null) out[String(value[index])] = text
    }
  } else if (value && typeof value === 'object') {
    for (const [field, item] of Object.entries(value as Record<string, unknown>)) {
      const text = asText(item)
      if (text !== null) out[field] = text
    }
  }
  return out
}

export async function redisHashSet(key: string, field: string, value: unknown): Promise<void> {
  await redisPipeline([['HSET', key, field, JSON.stringify(value)]])
}

/** Guarda el campo solo si no existe. Devuelve true si lo escribió. */
export async function redisHashSetIfAbsent(key: string, field: string, value: unknown): Promise<boolean> {
  const [result] = await redisPipeline([['HSETNX', key, field, JSON.stringify(value)]])
  return Number(result) === 1
}

export async function redisHashDelete(key: string, field: string): Promise<void> {
  await redisPipeline([['HDEL', key, field]])
}

export async function redisSetAdd(key: string, member: string): Promise<void> {
  await redisPipeline([['SADD', key, member]])
}

export async function redisSetMembers(key: string): Promise<Set<string>> {
  const [value] = await redisPipeline([['SMEMBERS', key]])
  return new Set(Array.isArray(value) ? value.map((item) => String(item)) : [])
}
