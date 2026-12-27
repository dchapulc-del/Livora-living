import { jsPDF } from 'jspdf'
import { availabilityLabel } from './availability'
import { formatPrice, type Listing } from '../data/listings'
import type { SiteConfig } from '../data/site'
import { sanitizeMediaUrl } from './safeUrl'

type PdfImage = {
  dataUrl: string
  width: number
  height: number
}

const PAGE_WIDTH = 210
const PAGE_HEIGHT = 297
const MARGIN = 16
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2
const INK = '#111111'
const MUTED = '#5c5c57'
const LINE = '#eaeae6'
const STONE = '#f5f5f0'

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace('#', '')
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

function absoluteUrl(src: string): string {
  const safe = sanitizeMediaUrl(src)
  if (!safe) return ''
  if (safe.startsWith('https://')) return safe
  if (typeof window === 'undefined') return safe
  return new URL(safe, window.location.origin).href
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('No se pudo cargar la imagen.'))
    image.src = src
  })
}

async function loadPdfImage(src?: string, fallback?: string): Promise<PdfImage | null> {
  const candidates = [src, fallback].filter((value): value is string => Boolean(value?.trim()))
  for (const candidate of candidates) {
    try {
      const image = await loadHtmlImage(absoluteUrl(candidate))
      const canvas = document.createElement('canvas')
      const maxSide = 1400
      const scale = Math.min(1, maxSide / Math.max(image.naturalWidth || 1, image.naturalHeight || 1))
      canvas.width = Math.max(1, Math.round((image.naturalWidth || 1) * scale))
      canvas.height = Math.max(1, Math.round((image.naturalHeight || 1) * scale))
      const context = canvas.getContext('2d')
      if (!context) continue
      context.fillStyle = '#f5f5f0'
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      return {
        dataUrl: canvas.toDataURL('image/jpeg', 0.86),
        width: canvas.width,
        height: canvas.height,
      }
    } catch {
      // Try the next source, then continue without this photo.
    }
  }
  return null
}

async function cropCover(image: PdfImage, widthMm: number, heightMm: number): Promise<PdfImage> {
  const source = await loadHtmlImage(image.dataUrl)
  const canvas = document.createElement('canvas')
  const pxPerMm = 8
  canvas.width = Math.max(1, Math.round(widthMm * pxPerMm))
  canvas.height = Math.max(1, Math.round(heightMm * pxPerMm))
  const context = canvas.getContext('2d')
  if (!context) return image
  const imageRatio = image.width / image.height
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
  context.fillStyle = '#f5f5f0'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(source, offsetX, offsetY, drawWidth, drawHeight)
  return {
    dataUrl: canvas.toDataURL('image/jpeg', 0.86),
    width: canvas.width,
    height: canvas.height,
  }
}

function wrapText(doc: jsPDF, text: string, width: number): string[] {
  return doc.splitTextToSize(text, width) as string[]
}

function ensureSpace(doc: jsPDF, y: number, needed: number): number {
  if (y + needed <= PAGE_HEIGHT - 22) return y
  doc.addPage()
  return MARGIN
}

function drawFooter(doc: jsPDF, siteConfig: SiteConfig) {
  const pageCount = doc.getNumberOfPages()
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page)
    setDraw(doc, LINE)
    doc.setLineWidth(0.2)
    doc.line(MARGIN, PAGE_HEIGHT - 16, PAGE_WIDTH - MARGIN, PAGE_HEIGHT - 16)
    setText(doc, MUTED)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    const contact = [
      siteConfig.phone ? `Tel. ${siteConfig.phone}` : '',
      siteConfig.whatsapp ? `WhatsApp ${siteConfig.whatsapp}` : '',
      siteConfig.email || '',
    ]
      .filter(Boolean)
      .join('  ·  ')
    doc.text(contact || siteConfig.brandName, MARGIN, PAGE_HEIGHT - 10)
    doc.text(`${page} / ${pageCount}`, PAGE_WIDTH - MARGIN, PAGE_HEIGHT - 10, { align: 'right' })
  }
}

async function drawCoverImage(doc: jsPDF, image: PdfImage, x: number, y: number, width: number, height: number) {
  const cropped = await cropCover(image, width, height)
  doc.addImage(cropped.dataUrl, 'JPEG', x, y, width, height)
}

function drawPhotoFallback(doc: jsPDF, x: number, y: number, width: number, height: number, label: string) {
  setFill(doc, STONE)
  doc.rect(x, y, width, height, 'F')
  setText(doc, MUTED)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text(label, x + width / 2, y + height / 2, { align: 'center' })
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

export async function downloadListingPdf(listing: Listing, siteConfig: SiteConfig): Promise<void> {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const pageUrl =
    typeof window === 'undefined'
      ? `/hogares/${listing.slug}`
      : `${window.location.origin}/hogares/${listing.slug}`

  const [logo, mainPhoto, secondPhoto, thirdPhoto] = await Promise.all([
    siteConfig.logoUrl ? loadPdfImage(siteConfig.logoUrl) : Promise.resolve(null),
    loadPdfImage(listing.images[0]?.src, listing.images[0]?.fallback),
    loadPdfImage(listing.images[1]?.src, listing.images[1]?.fallback),
    loadPdfImage(listing.images[2]?.src, listing.images[2]?.fallback),
  ])

  setFill(doc, '#fbfbf9')
  doc.rect(0, 0, PAGE_WIDTH, PAGE_HEIGHT, 'F')

  let y = MARGIN
  if (logo) {
    const logoHeight = 10
    const logoWidth = Math.min(42, (logo.width / logo.height) * logoHeight)
    doc.addImage(logo.dataUrl, 'JPEG', MARGIN, y, logoWidth, logoHeight)
  } else {
    setText(doc, INK)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(13)
    doc.text(siteConfig.brandName, MARGIN, y + 7)
  }

  setText(doc, MUTED)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  const urlLines = wrapText(doc, pageUrl, 92)
  doc.text(urlLines, PAGE_WIDTH - MARGIN, y + 6, { align: 'right' })
  y += 18

  setDraw(doc, LINE)
  doc.setLineWidth(0.3)
  doc.line(MARGIN, y, PAGE_WIDTH - MARGIN, y)
  y += 8

  const heroHeight = 78
  if (mainPhoto) {
    await drawCoverImage(doc, mainPhoto, MARGIN, y, CONTENT_WIDTH, heroHeight)
  } else {
    drawPhotoFallback(doc, MARGIN, y, CONTENT_WIDTH, heroHeight, 'Fotografía no disponible')
  }
  y += heroHeight + 4

  const thumbs = [secondPhoto, thirdPhoto]
  if (thumbs.some(Boolean)) {
    const gap = 4
    const thumbWidth = (CONTENT_WIDTH - gap) / 2
    const thumbHeight = 36
    for (const [index, photo] of thumbs.entries()) {
      const x = MARGIN + index * (thumbWidth + gap)
      if (photo) await drawCoverImage(doc, photo, x, y, thumbWidth, thumbHeight)
      else drawPhotoFallback(doc, x, y, thumbWidth, thumbHeight, 'Sin foto adicional')
    }
    y += thumbHeight + 8
  } else {
    y += 4
  }

  setText(doc, MUTED)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.text(`${listing.zone}  ·  ${listing.neighborhood}`.toUpperCase(), MARGIN, y)
  y += 7

  setText(doc, INK)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  const titleLines = wrapText(doc, listing.title, CONTENT_WIDTH)
  doc.text(titleLines, MARGIN, y)
  y += titleLines.length * 7 + 2

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  setText(doc, MUTED)
  doc.text(listing.address, MARGIN, y)
  y += 8

  setText(doc, INK)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)
  doc.text(`${formatPrice(listing.price)} / mes`, MARGIN, y)
  y += 8

  const areaMatch = listing.areaLabel.match(/(\d+(?:[–-]\d+)?)\s*m/i)
  const facts = [
    availabilityLabel(listing.availableFrom),
    listing.bedroomsLabel,
    listing.bathrooms === 1 ? '1 baño' : `${listing.bathrooms} baños`,
    listing.areaM2 ? `${listing.areaM2} m²` : areaMatch ? `${areaMatch[1]} m²` : '',
  ].filter(Boolean)
  setText(doc, INK)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text(facts.join('   ·   '), MARGIN, y)
  y += 8

  if (listing.promoBadge?.trim() || listing.promoDetails?.trim()) {
    const promoTitle = listing.promoBadge?.trim() || 'Promoción vigente'
    const promoBody = listing.promoDetails?.trim() || ''
    const promoLines = promoBody ? wrapText(doc, promoBody, CONTENT_WIDTH - 8) : []
    const boxHeight = 10 + (promoLines.length ? promoLines.length * 4.4 + 2 : 0)
    y = ensureSpace(doc, y, boxHeight + 4)
    setFill(doc, STONE)
    doc.rect(MARGIN, y, CONTENT_WIDTH, boxHeight, 'F')
    setText(doc, MUTED)
    doc.setFontSize(7)
    doc.text('PROMOCIÓN VIGENTE', MARGIN + 4, y + 4.5)
    setText(doc, INK)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.text(promoTitle, MARGIN + 4, y + 9)
    if (promoLines.length) {
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      setText(doc, MUTED)
      doc.text(promoLines, MARGIN + 4, y + 13.5)
    }
    y += boxHeight + 8
  }

  const sections: Array<{ title: string; body: string[] }> = [
    {
      title: 'Descripción',
      body: listing.description,
    },
    {
      title: 'Requisito de arrendamiento',
      body: [listing.requirements?.trim() || 'Aval o póliza jurídica, según el arrendador'],
    },
    {
      title: 'Condiciones',
      body: [
        `Mantenimiento: ${
          listing.maintenanceIncluded
            ? 'incluido en la renta.'
            : 'no incluido; el monto se confirma al agendar la visita.'
        }`,
        `Contrato: estancia mínima de ${listing.minStay?.trim() || '12 meses'}.`,
        listing.parkingNote.toLowerCase().startsWith('estacionamiento')
          ? listing.parkingNote
          : `Estacionamiento: ${listing.parkingNote}`,
        listing.petNote.toLowerCase().startsWith('mascota') || listing.petNote.toLowerCase().startsWith('pet ')
          ? listing.petNote
          : `Mascotas: ${listing.petNote}`,
        listing.furnishedNote.toLowerCase().startsWith('mobiliario')
          ? listing.furnishedNote
          : `Mobiliario: ${listing.furnishedNote}`,
      ],
    },
    {
      title: 'Amenidades principales',
      body: listing.amenities.length > 0 ? [listing.amenities.join('  ·  ')] : ['Consulta amenidades al agendar la visita.'],
    },
    {
      title: 'Puntos cercanos',
      body:
        listing.nearbyPoints && listing.nearbyPoints.length > 0
          ? listing.nearbyPoints.map((point) => point.name)
          : ['La ubicación exacta se confirma al agendar la visita.'],
    },
  ]

  for (const section of sections) {
    y = ensureSpace(doc, y, 16)
    setText(doc, INK)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(11)
    doc.text(section.title, MARGIN, y)
    y += 5
    setDraw(doc, LINE)
    doc.line(MARGIN, y, PAGE_WIDTH - MARGIN, y)
    y += 5
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    setText(doc, MUTED)
    for (const paragraph of section.body) {
      const lines = wrapText(doc, paragraph, CONTENT_WIDTH)
      y = ensureSpace(doc, y, lines.length * 4.4 + 3)
      doc.text(lines, MARGIN, y)
      y += lines.length * 4.4 + 2.5
    }
    y += 3
  }

  drawFooter(doc, siteConfig)
  doc.save(listingPdfFilename(listing.slug))
}
