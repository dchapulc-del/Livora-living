import type { VercelRequest, VercelResponse } from '@vercel/node'
import { put } from '@vercel/blob'
import { requireAuth } from '../_lib/auth.js'
import { slugify } from '../_lib/catalog.js'
import { methodNotAllowed, noStore, readJsonBody } from '../_lib/http.js'

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_BYTES = 4 * 1024 * 1024

type UploadBody = {
  filename?: string
  contentType?: string
  dataBase64?: string
}

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '8mb',
    },
  },
}

function extensionFor(contentType: string, filename: string): string {
  if (contentType === 'image/png') return 'png'
  if (contentType === 'image/webp') return 'webp'
  if (contentType === 'image/jpeg') return 'jpg'
  const match = filename.toLowerCase().match(/\.(jpe?g|png|webp)$/)
  return match?.[1] === 'jpeg' ? 'jpg' : (match?.[1] ?? 'jpg')
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    methodNotAllowed(res, ['POST'])
    return
  }

  noStore(res)
  if (!requireAuth(req, res)) return

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    res.status(503).json({ error: 'El almacenamiento de Vercel Blob no está configurado.' })
    return
  }

  try {
    const body = readJsonBody<UploadBody>(req)
    const filename = body.filename?.trim() || 'foto.jpg'
    const contentType = (body.contentType ?? '').trim().toLowerCase()
    const raw = (body.dataBase64 ?? '').trim()
    const dataBase64 = raw.includes(',') ? (raw.split(',').pop() ?? '') : raw

    if (!ALLOWED_TYPES.has(contentType)) {
      res.status(400).json({ error: 'Solo se aceptan imágenes JPG, PNG o WebP.' })
      return
    }
    if (!dataBase64) {
      res.status(400).json({ error: 'Falta el archivo de la imagen.' })
      return
    }

    const buffer = Buffer.from(dataBase64, 'base64')
    if (buffer.byteLength === 0) {
      res.status(400).json({ error: 'La imagen no se pudo leer.' })
      return
    }
    if (buffer.byteLength > MAX_BYTES) {
      res.status(400).json({ error: 'Cada imagen debe pesar máximo 4 MB.' })
      return
    }

    const stamp = Date.now()
    const slug = slugify(filename.replace(/\.[^.]+$/, '')) || 'foto'
    const pathname = `properties/${stamp}-${slug}.${extensionFor(contentType, filename)}`
    const blob = await put(pathname, buffer, {
      access: 'public',
      contentType,
      addRandomSuffix: false,
    })

    res.status(200).json({ url: blob.url })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'No se pudo subir la imagen.'
    res.status(500).json({ error: message })
  }
}
