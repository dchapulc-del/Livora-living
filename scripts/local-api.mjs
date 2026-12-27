import { createServer } from 'node:http'
import { parse } from 'node:url'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const PORT = Number(process.env.LOCAL_API_PORT || 3001)
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.LIVORA_LOCAL_DATA_DIR) {
  process.env.LIVORA_LOCAL_DATA_DIR = path.join(ROOT, '.data/local')
}

const routes = {
  'GET /api/admin/catalog': () => import('../api/admin/catalog.ts'),
  'GET /api/admin/leads': () => import('../api/admin/leads.ts'),
  'POST /api/admin/leads': () => import('../api/admin/leads.ts'),
  'PATCH /api/admin/leads': () => import('../api/admin/leads.ts'),
  'DELETE /api/admin/leads': () => import('../api/admin/leads.ts'),
  'PUT /api/admin/settings': () => import('../api/admin/settings.ts'),
  'GET /api/public-data': () => import('../api/public-data.ts'),
  'POST /api/public-data': () => import('../api/public-data.ts'),
  'POST /api/auth/login': () => import('../api/auth/login.ts'),
  'POST /api/auth/logout': () => import('../api/auth/logout.ts'),
  'GET /api/auth/me': () => import('../api/auth/me.ts'),
  'POST /api/leads': () => import('../api/leads.ts'),
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (chunk) => chunks.push(chunk))
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })
}

function createResponse(res) {
  const headers = {}
  return {
    statusCode: 200,
    setHeader(name, value) {
      headers[name] = value
      res.setHeader(name, value)
    },
    status(code) {
      this.statusCode = code
      return this
    },
    json(payload) {
      if (!res.headersSent) {
        res.statusCode = this.statusCode
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        for (const [key, value] of Object.entries(headers)) res.setHeader(key, value)
      }
      res.end(JSON.stringify(payload))
    },
    end(body) {
      if (!res.headersSent) {
        res.statusCode = this.statusCode
        for (const [key, value] of Object.entries(headers)) res.setHeader(key, value)
      }
      res.end(body)
    },
    send(body) {
      this.end(body)
    },
  }
}

const server = createServer(async (req, res) => {
  const url = parse(req.url || '/', true)
  const pathname = url.pathname || '/'
  const key = `${req.method || 'GET'} ${pathname}`
  const loader = routes[key]
  if (!loader) {
    res.statusCode = 404
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(JSON.stringify({ error: 'No encontrado.' }))
    return
  }

  try {
    const raw = await readBody(req)
    const contentType = String(req.headers['content-type'] || '')
    let body = undefined
    if (raw.length > 0) {
      const text = raw.toString('utf8')
      if (contentType.includes('application/json') || text.startsWith('{') || text.startsWith('[')) {
        try {
          body = JSON.parse(text)
        } catch {
          body = text
        }
      } else {
        body = text
      }
    }

    const mod = await loader()
    const vercelReq = {
      method: req.method,
      headers: req.headers,
      query: url.query,
      body,
      socket: req.socket,
    }
    await mod.default(vercelReq, createResponse(res))
  } catch (error) {
    res.statusCode = 500
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.end(JSON.stringify({ error: error instanceof Error ? error.message : 'Error local.' }))
  }
})

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Local API listening on http://127.0.0.1:${PORT}`)
})
