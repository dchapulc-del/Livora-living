const GA4_PATTERN = /^G-[A-Z0-9]{4,16}$/i
const META_PIXEL_PATTERN = /^\d{5,20}$/

export function normalizeGa4MeasurementId(value: unknown): string {
  const next = typeof value === 'string' ? value.trim().toUpperCase() : ''
  return GA4_PATTERN.test(next) ? next : ''
}

export function normalizeMetaPixelId(value: unknown): string {
  const next = typeof value === 'string' ? value.trim() : ''
  return META_PIXEL_PATTERN.test(next) ? next : ''
}

export function isBlankTrackingId(value: unknown): boolean {
  return typeof value !== 'string' || value.trim() === ''
}

export function ga4MeasurementIdError(value: unknown): string {
  if (isBlankTrackingId(value)) return ''
  return normalizeGa4MeasurementId(value)
    ? ''
    : 'El ID de Google Analytics 4 debe verse como G-XXXXXXXXXX.'
}

export function metaPixelIdError(value: unknown): string {
  if (isBlankTrackingId(value)) return ''
  return normalizeMetaPixelId(value) ? '' : 'El ID de Meta Pixel debe ser numérico.'
}
