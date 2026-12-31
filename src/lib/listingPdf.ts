import { jsPDF } from 'jspdf'
import { availabilityLabel } from './availability'
import { formatPrice, type Listing } from '../data/listings'
import { isDarkColor, type SiteConfig } from '../data/site'
import { sanitizeMediaUrl } from './safeUrl'

type PdfImage = {
  dataUrl: string
  width: number
  height: number
  format: 'JPEG' | 'PNG'
}

const PAGE_WIDTH = 210
const PAGE_HEIGHT = 297
const MARGIN = 14
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2
const INK = '#1a1a1a'
const MUTED = '#5c5c57'
const LINE = '#e4e4de'
const PAPER = '#fbfbf9'
const STONE = '#f3f3ee'
const FOOTER_TOP = PAGE_HEIGHT - 18
const IMAGE_TIMEOUT_MS = 8000

function normalizeHex(hex: string, fallback: string): string {
  const value = hex.trim().replace('#', '')
  if (/^[0-9a-fA-F]{3}$/.test(value)) {
    return `#${value
      .split('')
      .map((char) => char + char)
      .join('')}`
  }
  if (/^[0-9a-fA-F]{6}$/.test(value)) return `#${value}`
  return fallback
}

function hexToRgb(hex: string): [number, number, number] {
  const value = normalizeHex(hex, INK).slice(1)
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ]
}

function setFill(doc: jsPDF, hex: string) {
  const [r, g, b] = hexToRgb(hex)
  doc.setFillColor(r, g, b)
}

function setDraw(doc: jsPDF, hex: string) {
  const [r, g, b] = hexToRgb(hex)
  doc.setDrawColor(r, g, b)
}

function setText(doc: jsPDF, hex: string) {
  const [r, g, b] = hexToRgb(hex)
  doc.setTextColor(r, g, b)
}

function contrastOn(hex: string): string {
  return isDarkColor(hex) ? PAPER : INK
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error('Tiempo de espera agotado.')), ms)
    promise.then(
      (value) => {
        window.clearTimeout(timer)
        resolve(value)
      },
      (error: unknown) => {
        window.clearTimeout(timer)
        reject(error)
      },
    )
  })
}

function absoluteUrl(src: string): string {
  const safe = sanitizeMediaUrl(src)
  if (!safe) return ''
  if (safe.startsWith('https://')) return safe
  if (typeof window === 'undefined') return safe
  return new URL(safe, window.location.origin).href
}

function loadHtmlImage(src: string, cors: boolean): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    if (cors) image.crossOrigin = 'anonymous'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('No se pudo cargar la imagen.'))
    image.src = src
  })
}

function canvasToPdfImage(canvas: HTMLCanvasElement, format: 'JPEG' | 'PNG'): PdfImage {
  return {
    dataUrl: format === 'PNG' ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.86),
    width: canvas.width,
    height: canvas.height,
    format,
  }
}

function drawImageToCanvas(
  image: HTMLImageElement,
  maxSide: number,
  fill: string | null,
): HTMLCanvasElement | null {
  const canvas = document.createElement('canvas')
  const sourceWidth = image.naturalWidth || image.width || 1
  const sourceHeight = image.naturalHeight || image.height || 1
  const scale = Math.min(1, maxSide / Math.max(sourceWidth, sourceHeight))
  canvas.width = Math.max(1, Math.round(sourceWidth * scale))
  canvas.height = Math.max(1, Math.round(sourceHeight * scale))
  const context = canvas.getContext('2d')
  if (!context) return null
  if (fill) {
    context.fillStyle = fill
    context.fillRect(0, 0, canvas.width, canvas.height)
  }
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas
}

async function imageFromBlob(blob: Blob, asPng: boolean): Promise<PdfImage | null> {
  const objectUrl = URL.createObjectURL(blob)
  try {
    const image = await loadHtmlImage(objectUrl, false)
    const canvas = drawImageToCanvas(image, asPng ? 800 : 1400, asPng ? null : STONE)
    if (!canvas) return null
    return canvasToPdfImage(canvas, asPng ? 'PNG' : 'JPEG')
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

async function fetchImageBlob(url: string): Promise<Blob | null> {
  try {
    const response = await withTimeout(fetch(url, { mode: 'cors', credentials: 'omit' }), IMAGE_TIMEOUT_MS)
    if (!response.ok) return null
    const blob = await response.blob()
    if (blob.type && !blob.type.startsWith('image/') && blob.type !== 'application/octet-stream') {
      return null
    }
    return blob
  } catch {
    return null
  }
}

async function loadPdfImage(src?: string, fallback?: string, asPng = false): Promise<PdfImage | null> {
  const candidates = [src, fallback].filter((value): value is string => Boolean(value?.trim()))
  for (const candidate of candidates) {
    const url = absoluteUrl(candidate)
    if (!url) continue

    const blob = await fetchImageBlob(url)
    if (blob) {
      try {
        const pdfImage = await imageFromBlob(blob, asPng)
        if (pdfImage) return pdfImage
      } catch {
        // Continue with the next loading strategy.
      }
    }

    try {
      const image = await withTimeout(loadHtmlImage(url, true), IMAGE_TIMEOUT_MS)
      const canvas = drawImageToCanvas(image, asPng ? 800 : 1400, asPng ? null : STONE)
      if (!canvas) continue
      return canvasToPdfImage(canvas, asPng ? 'PNG' : 'JPEG')
    } catch {
      // CORS or decode failure: try the next source, then continue without this photo.
    }
  }
  return null
}

async function cropCover(image: PdfImage, widthMm: number, heightMm: number): Promise<PdfImage> {
  const source = await loadHtmlImage(image.dataUrl, false)
  const canvas = document.createElement('canvas')
  const pxPerMm = 8
  canvas.width = Math.max(1, Math.round(widthMm * pxPerMm))
  canvas.height = Math.max(1, Math.round(heightMm * pxPerMm))
  const context = canvas.getContext('2d')
  if (!context) return image

  const imageRatio = image.width / Math.max(image.height, 1)
  const boxRatio = canvas.width / canvas.height
  let drawWidth = canvas.width
  let drawHeight = canvas.height
  let offsetX = 0
  let offsetY = 0
  if (imageRatio > boxRatio) {
    drawWidth = canvas.height * imageRatio
    offsetX = (canvas.width - drawWidth) / 2
  } else {
    drawHeight = canvas.width / imageRatio
    offsetY = (canvas.height - drawHeight) / 2
  }

  context.fillStyle = STONE
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(source, offsetX, offsetY, drawWidth, drawHeight)
  return canvasToPdfImage(canvas, 'JPEG')
}

function wrapText(doc: jsPDF, text: string, width: number): string[] {
  return doc.splitTextToSize(text, width) as string[]
}

function wrapWithFont(
  doc: jsPDF,
  text: string,
  width: number,
  style: 'normal' | 'bold',
  size: number,
): string[] {
  doc.setFont('helvetica', style)
  doc.setFontSize(size)
  return wrapText(doc, text, width)
}

function listingPageUrl(slug: string, locale: 'es' | 'en' = 'es'): string {
  const path = locale === 'en' ? `/en/hogares/${slug}` : `/hogares/${slug}`
  if (typeof window === 'undefined') return path
  return `${window.location.origin}${path}`
}

function bathroomsLabel(count: number, locale: 'es' | 'en' = 'es'): string {
  if (locale === 'en') return count === 1 ? '1 bathroom' : `${count} bathrooms`
  if (count === 1) return '1 baño'
  return `${count} baños`
}

function areaLabel(listing: Listing): string {
  if (listing.areaM2 && listing.areaM2 > 0) return `${listing.areaM2} m²`
  const match = listing.areaLabel.match(/(\d+(?:[–-]\d+)?)\s*m/i)
  return match ? `${match[1]} m²` : ''
}

function conciseDescription(listing: Listing): string {
  const summary = listing.summary?.trim()
  const first = listing.description.find((paragraph) => paragraph.trim())?.trim() || ''
  if (summary && first && summary !== first) return `${summary} ${first}`
  return summary || first || listing.description.join(' ')
}

function contactLines(siteConfig: SiteConfig): string[] {
  return [
    siteConfig.whatsapp ? `WhatsApp ${siteConfig.whatsapp}` : '',
    siteConfig.phone && siteConfig.phone !== siteConfig.whatsapp ? `Tel. ${siteConfig.phone}` : '',
    siteConfig.email || '',
  ].filter(Boolean)
}

function drawPhotoFallback(doc: jsPDF, x: number, y: number, width: number, height: number, label: string) {
  setFill(doc, STONE)
  doc.rect(x, y, width, height, 'F')
  setText(doc, MUTED)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text(label, x + width / 2, y + height / 2, { align: 'center' })
}

async function drawCoverImage(
  doc: jsPDF,
  image: PdfImage,
  x: number,
  y: number,
  width: number,
  height: number,
) {
  try {
    const cropped = await cropCover(image, width, height)
    doc.addImage(cropped.dataUrl, 'JPEG', x, y, width, height)
  } catch {
    drawPhotoFallback(doc, x, y, width, height, 'Fotografía no disponible')
  }
}

function drawPageChrome(doc: jsPDF, accent: string) {
  setFill(doc, PAPER)
  doc.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT, 'F')
  setFill(doc, accent)
  doc.rect(0, 0, PAGE_WIDTH, 3.2, 'F')
}

function drawFooter(doc: jsPDF, siteConfig: SiteConfig, accent: string) {
  const pageCount = doc.getNumberOfPages()
  const contact = contactLines(siteConfig).join('   ·   ')
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page)
    setFill(doc, accent)
    doc.rect(0, PAGE_HEIGHT - 3.2, PAGE_WIDTH, 3.2, 'F')
    setDraw(doc, LINE)
    doc.setLineWidth(0.2)
    doc.line(MARGIN, FOOTER_TOP, PAGE_WIDTH - MARGIN, FOOTER_TOP)
    setText(doc, MUTED)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.text(contact || siteConfig.brandName, MARGIN, PAGE_HEIGHT - 10)
    doc.text(`${page} / ${pageCount}`, PAGE_WIDTH - MARGIN, PAGE_HEIGHT - 10, { align: 'right' })
  }
}

export function listingPdfFilename(slug: string): string {
  const clean = slug
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return `ficha-${clean || 'hogar'}.pdf`
}

export async function buildListingPdf(
  listing: Listing,
  siteConfig: SiteConfig,
  locale: 'es' | 'en' = 'es',
): Promise<jsPDF> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true })
  const accent = normalizeHex(siteConfig.accentColor, INK)
  const stone = normalizeHex(siteConfig.darkColor, STONE)
  const pageUrl = listingPageUrl(listing.slug, locale)
  const tagline =
    locale === 'en'
      ? siteConfig.heroSubtitleEn.trim() || siteConfig.heroHeadlineEn.trim() || siteConfig.heroSubtitle.trim()
      : siteConfig.heroSubtitle.trim() || siteConfig.heroHeadline.trim()
  const copy = locale === 'en'
    ? {
        photoMissing: 'Photo unavailable',
        perMonth: '/ month',
        promo: 'PROMOTION',
        promoFallback: 'Current promotion',
        description: 'Description',
        amenities: 'Amenities',
        conditions: 'Terms',
        maintenance: 'Maintenance included in the rent.',
        minStay: 'Minimum stay',
        requirement: 'Requirement',
        ctaTitle: 'Book an in-person visit',
        ctaBody: `See ${listing.title} before you sign. Write to us to confirm a time and tour the apartment.`,
      }
    : {
        photoMissing: 'Fotografía no disponible',
        perMonth: '/ mes',
        promo: 'PROMOCIÓN',
        promoFallback: 'Promoción vigente',
        description: 'Descripción',
        amenities: 'Amenidades',
        conditions: 'Condiciones',
        maintenance: 'Mantenimiento incluido en la renta.',
        minStay: 'Estancia mínima',
        requirement: 'Requisito',
        ctaTitle: 'Agenda una visita presencial',
        ctaBody: `Conoce ${listing.title} antes de firmar. Escríbenos para confirmar horario y recorrer el departamento.`,
      }

  const gallerySources = listing.images.slice(1, 5)
  const [logo, mainPhoto, ...galleryPhotos] = await Promise.all([
    siteConfig.logoUrl ? loadPdfImage(siteConfig.logoUrl, undefined, true) : Promise.resolve(null),
    loadPdfImage(listing.images[0]?.src, listing.images[0]?.fallback),
    ...gallerySources.map((image) => loadPdfImage(image.src, image.fallback)),
  ])

  drawPageChrome(doc, accent)

  let y = 10
  if (logo) {
    const logoHeight = 11
    const logoWidth = Math.min(46, (logo.width / Math.max(logo.height, 1)) * logoHeight)
    try {
      doc.addImage(logo.dataUrl, logo.format, MARGIN, y, logoWidth, logoHeight)
    } catch {
      setText(doc, INK)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(13)
      doc.text(siteConfig.brandName, MARGIN, y + 7)
    }
  } else {
    setText(doc, INK)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(13)
    doc.text(siteConfig.brandName, MARGIN, y + 7)
  }

  if (tagline) {
    setText(doc, MUTED)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    const taglineLines = wrapWithFont(doc, tagline, 88, 'normal', 8)
    doc.text(taglineLines.slice(0, 2), PAGE_WIDTH - MARGIN, y + 4.5, { align: 'right' })
  }

  y = 26
  setDraw(doc, accent)
  doc.setLineWidth(0.45)
  doc.line(MARGIN, y, PAGE_WIDTH - MARGIN, y)
  y += 6

  const heroHeight = 74
  if (mainPhoto) {
    await drawCoverImage(doc, mainPhoto, MARGIN, y, CONTENT_WIDTH, heroHeight)
  } else {
    drawPhotoFallback(doc, MARGIN, y, CONTENT_WIDTH, heroHeight, copy.photoMissing)
  }
  y += heroHeight + 3.5

  const visibleGallery = galleryPhotos.filter((photo): photo is PdfImage => Boolean(photo)).slice(0, 4)
  if (visibleGallery.length > 0) {
    const gap = 3
    const count = visibleGallery.length
    const thumbWidth = (CONTENT_WIDTH - gap * (count - 1)) / count
    const thumbHeight = count >= 4 ? 28 : 32
    for (const [index, photo] of visibleGallery.entries()) {
      const x = MARGIN + index * (thumbWidth + gap)
      await drawCoverImage(doc, photo, x, y, thumbWidth, thumbHeight)
    }
    y += thumbHeight + 8
  } else {
    y += 4
  }

  setText(doc, MUTED)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  const zoneLine = [listing.zone, listing.neighborhood].filter(Boolean).join('  ·  ').toUpperCase()
  if (zoneLine) {
    doc.text(zoneLine, MARGIN, y)
    y += 6
  }

  setText(doc, INK)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  const titleLines = wrapWithFont(doc, listing.title, CONTENT_WIDTH, 'bold', 18)
  doc.text(titleLines.slice(0, 2), MARGIN, y)
  y += Math.min(titleLines.length, 2) * 7 + 1

  if (listing.address.trim()) {
    setText(doc, MUTED)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(10)
    const addressLines = wrapWithFont(doc, listing.address, CONTENT_WIDTH, 'normal', 10)
    doc.text(addressLines.slice(0, 2), MARGIN, y)
    y += Math.min(addressLines.length, 2) * 4.6 + 3
  }

  setText(doc, accent)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.text(`${formatPrice(listing.price, locale)} ${copy.perMonth}`, MARGIN, y)
  y += 8

  const facts = [
    listing.bedroomsLabel,
    bathroomsLabel(listing.bathrooms, locale),
    areaLabel(listing),
    availabilityLabel(listing.availableFrom, locale),
  ].filter(Boolean)

  const chipGap = 2.5
  let chipX = MARGIN
  const chipY = y
  const chipHeight = 7
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  for (const fact of facts) {
    const chipWidth = Math.min(CONTENT_WIDTH, doc.getTextWidth(fact) + 6)
    if (chipX + chipWidth > PAGE_WIDTH - MARGIN) break
    setFill(doc, stone)
    doc.roundedRect(chipX, chipY, chipWidth, chipHeight, 1, 1, 'F')
    setText(doc, INK)
    doc.text(fact, chipX + 3, chipY + 4.7)
    chipX += chipWidth + chipGap
  }
  y += chipHeight + 8

  if (listing.promoBadge?.trim() || listing.promoDetails?.trim()) {
    const promoTitle = listing.promoBadge?.trim() || copy.promoFallback
    const promoBody = listing.promoDetails?.trim() || ''
    const promoLines = promoBody ? wrapWithFont(doc, promoBody, CONTENT_WIDTH - 10, 'normal', 8).slice(0, 3) : []
    const boxHeight = 11 + (promoLines.length ? promoLines.length * 4.2 + 1 : 0)
    setFill(doc, stone)
    doc.rect(MARGIN, y, CONTENT_WIDTH, boxHeight, 'F')
    setFill(doc, accent)
    doc.rect(MARGIN, y, 1.4, boxHeight, 'F')
    setText(doc, MUTED)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7)
    doc.text(copy.promo, MARGIN + 5, y + 4.4)
    setText(doc, INK)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.text(promoTitle, MARGIN + 5, y + 9)
    if (promoLines.length) {
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      setText(doc, MUTED)
      doc.text(promoLines, MARGIN + 5, y + 13.4)
    }
    y += boxHeight + 7
  }

  const amenities = listing.amenities.map((item) => item.trim()).filter(Boolean)
  const ctaHeight = 38
  const ctaTop = FOOTER_TOP - ctaHeight - 4
  const pageLimit = FOOTER_TOP - 6
  const description = conciseDescription(listing)
  const descriptionLines = description
    ? wrapWithFont(doc, description, CONTENT_WIDTH, 'normal', 9).slice(0, 6)
    : []

  const drawSectionTitle = (title: string) => {
    setText(doc, INK)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.text(title, MARGIN, y)
    y += 4.5
    setDraw(doc, LINE)
    doc.setLineWidth(0.25)
    doc.line(MARGIN, y, PAGE_WIDTH - MARGIN, y)
    y += 5
  }

  const startContinuationPage = () => {
    if (doc.getNumberOfPages() >= 2) return
    doc.addPage()
    drawPageChrome(doc, accent)
    y = 12
    setText(doc, MUTED)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.text(`${siteConfig.brandName}  ·  ${listing.title}`, MARGIN, y)
    y += 10
  }

  if (descriptionLines.length) {
    if (y + 16 + descriptionLines.length * 4.3 > pageLimit) startContinuationPage()
    drawSectionTitle(copy.description)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    setText(doc, MUTED)
    doc.text(descriptionLines, MARGIN, y)
    y += descriptionLines.length * 4.3 + 7
  }

  if (amenities.length > 0) {
    const amenitiesHeight = 16 + Math.ceil(Math.min(amenities.length, 12) / 2) * 5
    if (y + amenitiesHeight > pageLimit) startContinuationPage()
    drawSectionTitle(copy.amenities)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    setText(doc, MUTED)
    const shown = amenities.slice(0, 12)
    const columnWidth = (CONTENT_WIDTH - 6) / 2
    for (let index = 0; index < shown.length; index += 2) {
      if (y + 5 > pageLimit) {
        startContinuationPage()
      }
      const left = shown[index] ?? ''
      const right = shown[index + 1] ?? ''
      doc.text(`·  ${left}`, MARGIN, y)
      if (right) doc.text(`·  ${right}`, MARGIN + columnWidth + 6, y)
      y += 5
    }
    y += 6
  }

  const details = [
    listing.maintenanceIncluded ? copy.maintenance : '',
    `${copy.minStay}: ${listing.minStay?.trim() || (locale === 'en' ? '12 months' : '12 meses')}.`,
    listing.parkingNote.trim(),
    listing.petNote.trim(),
    listing.furnishedNote.trim(),
    listing.requirements?.trim() ? `${copy.requirement}: ${listing.requirements.trim()}` : '',
  ].filter(Boolean)

  if (details.length > 0) {
    if (y + 28 > ctaTop) startContinuationPage()
    drawSectionTitle(copy.conditions)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.5)
    setText(doc, MUTED)
    for (const detail of details.slice(0, 6)) {
      const lines = wrapWithFont(doc, detail, CONTENT_WIDTH, 'normal', 8.5).slice(0, 2)
      if (y + lines.length * 4 > ctaTop - 4) break
      doc.text(lines, MARGIN, y)
      y += lines.length * 4 + 1.6
    }
  }

  if (y > ctaTop - 2) startContinuationPage()

  const ctaText = contrastOn(accent)
  setFill(doc, accent)
  doc.roundedRect(MARGIN, ctaTop, CONTENT_WIDTH, ctaHeight, 1.5, 1.5, 'F')
  setText(doc, ctaText)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text(copy.ctaTitle, MARGIN + 6, ctaTop + 8)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  const ctaBody = wrapWithFont(
    doc,
    copy.ctaBody,
    CONTENT_WIDTH - 12,
    'normal',
    8.5,
  )
  setText(doc, ctaText)
  doc.text(ctaBody.slice(0, 2), MARGIN + 6, ctaTop + 14)
  const contact = contactLines(siteConfig).join('   ·   ')
  if (contact) doc.text(contact, MARGIN + 6, ctaTop + 24)
  const urlLines = wrapWithFont(doc, pageUrl, CONTENT_WIDTH - 12, 'normal', 8.5)
  doc.text(urlLines[0] ?? pageUrl, MARGIN + 6, ctaTop + 31)

  drawFooter(doc, siteConfig, accent)
  return doc
}

export async function downloadListingPdf(
  listing: Listing,
  siteConfig: SiteConfig,
  locale: 'es' | 'en' = 'es',
): Promise<void> {
  const doc = await buildListingPdf(listing, siteConfig, locale)
  const filename = listingPdfFilename(listing.slug)
  const blob = doc.output('blob')
  const url = URL.createObjectURL(blob)
  try {
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.rel = 'noopener'
    document.body.appendChild(link)
    link.click()
    link.remove()
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 1500)
  }
}
