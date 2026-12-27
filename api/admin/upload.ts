import type { VercelRequest, VercelResponse } from '@vercel/node'
import { put } from '@vercel/blob'
import { requireAuth } from '../_lib/auth.js'
import { slugify } from '../_lib/catalog.js'
import { isInvalidJsonError, methodNotAllowed, noStore, readJsonBody } from '../_lib/http.js'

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

function hasImageSignature(buffer: Buffer, contentType: string): boolean {
  if (contentType === 'image/jpeg') {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
  }
  if (contentType === 'image/png') {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    )
  }
  if (contentType === 'image/webp') {
    return (
      buffer.length >= 12 &&
      buffer.toString('ascii', 0, 4) === 'RIFF' &&
      buffer.toString('ascii', 8, 12) === 'WEBP'
    )
  }
  return false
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
    const body = readJsonBody<UploadBody>(req, 8_000_000)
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
    if (!hasImageSignature(buffer, contentType)) {
      res.status(400).json({ error: 'El archivo no es una imagen JPG, PNG o WebP válida.' })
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
    if (isInvalidJsonError(error)) {
      res.status(400).json({ error: 'JSON inválido.' })
      return
    }
    res.status(500).json({ error: 'No se pudo subir la imagen.' })
  }
}
