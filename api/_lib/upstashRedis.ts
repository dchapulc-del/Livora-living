type RedisCredentials = {
  url: string
  token: string
}

type RedisPipelineItem = {
  result?: unknown
  error?: string
}

function firstEnv(...names: string[]): string {
  for (const name of names) {
    const value = process.env[name]?.trim()
    if (value) return value
  }
  return ''
}

export function redisCredentials(): RedisCredentials | null {
  const url = firstEnv('UPSTASH_REDIS_REST_URL', 'KV_REST_API_URL').replace(/\/$/, '')
  const token = firstEnv('UPSTASH_REDIS_REST_TOKEN', 'KV_REST_API_TOKEN')
  if (!url || !token) return null
  return { url, token }
}

export function redisConfigured(): boolean {
  return redisCredentials() !== null
}

export async function redisPipeline(commands: Array<Array<string | number>>): Promise<unknown[]> {
  const credentials = redisCredentials()
  if (!credentials) {
    throw new Error('Upstash Redis no está configurado.')
  }

  const response = await fetch(`${credentials.url}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${credentials.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
  })

  if (!response.ok) {
    throw new Error('No se pudo hablar con Upstash Redis.')
  }

  const payload = (await response.json()) as RedisPipelineItem[] | RedisPipelineItem
  const rows = Array.isArray(payload) ? payload : [payload]
  return rows.map((row) => {
    if (row?.error) throw new Error('Upstash Redis rechazó un comando.')
    return row?.result
  })
}
