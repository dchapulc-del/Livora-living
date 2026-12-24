export type CompressKind = 'photo' | 'logo'

export type CompressedImage = {
  file: File
  originalBytes: number
  compressedBytes: number
  savedLabel: string
}

const QUALITY = 0.82

function maxWidthFor(kind: CompressKind): number {
  return kind === 'logo' ? 600 : 1600
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality)
  })
}

function supportsWebp(): boolean {
  try {
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
    return canvas.toDataURL('image/webp').startsWith('data:image/webp')
  } catch {
    return false
  }
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      URL.revokeObjectURL(url)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('No se pudo leer la imagen.'))
    }
    image.src = url
  })
}

export async function compressImage(file: File, kind: CompressKind = 'photo'): Promise<CompressedImage> {
  const originalBytes = file.size
  try {
    const image = await loadImage(file)
    const maxWidth = maxWidthFor(kind)
    const scale = image.width > maxWidth ? maxWidth / image.width : 1
    const width = Math.max(1, Math.round(image.width * scale))
    const height = Math.max(1, Math.round(image.height * scale))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) {
      return {
        file,
        originalBytes,
        compressedBytes: originalBytes,
        savedLabel: '',
      }
    }
    context.drawImage(image, 0, 0, width, height)

    const webp = supportsWebp()
    const mime = webp ? 'image/webp' : 'image/jpeg'
    const blob = (await canvasToBlob(canvas, mime, QUALITY)) ?? (await canvasToBlob(canvas, 'image/jpeg', QUALITY))
    if (!blob) {
      return {
        file,
        originalBytes,
        compressedBytes: originalBytes,
        savedLabel: '',
      }
    }

    const extension = blob.type === 'image/webp' ? 'webp' : 'jpg'
    const nextFile = new File([blob], file.name.replace(/\.[^.]+$/, `.${extension}`), {
      type: blob.type || 'image/jpeg',
      lastModified: Date.now(),
    })
    const compressedBytes = nextFile.size
    const saved = originalBytes > compressedBytes ? originalBytes - compressedBytes : 0
    const savedLabel =
      saved > 0
        ? `Optimizada: ${formatBytes(compressedBytes)} (antes ${formatBytes(originalBytes)})`
        : `Lista para subir: ${formatBytes(compressedBytes)}`

    return { file: nextFile, originalBytes, compressedBytes, savedLabel }
  } catch {
    return {
      file,
      originalBytes,
      compressedBytes: originalBytes,
      savedLabel: '',
    }
  }
}
