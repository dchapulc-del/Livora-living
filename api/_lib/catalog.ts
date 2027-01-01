import { existsSync } from 'node:fs'
import path from 'node:path'
import { put } from '@vercel/blob'
import fallbackCatalog from './catalogFallback.json' with { type: 'json' }
import granCiudadLocalPhotos from './granCiudadLocalPhotos.json' with { type: 'json' }
import { REDIS_CATALOG_KEY, redisGetJson, redisSetJson, redisStoreConfigured } from './redisStore.js'
import { sanitizeMediaUrl } from '../../src/lib/safeUrl.js'
import { readBlobJson } from './blobJson.js'
import {
  listings,
  seedListingBySlug,
  type Listing,
  type ListingImage,
  type ListingStatus,
  type NearbyPoint,
  type UnitType,
} from '../../src/data/listings.js'
import { defaultSiteConfig, mergeSiteConfig, type SiteConfig } from '../../src/data/site.js'

export const CATALOG_PATH = 'data/catalog.json'

export type CatalogProperty = Listing & {
  status: ListingStatus
  minStay: string
  requirements: string
  furnished: boolean
  areaM2: number | null
  availableFrom: string
  lat: number | null
  lng: number | null
  nearbyPoints: NearbyPoint[]
}

export type CatalogData = {
  listings: CatalogProperty[]
  siteConfig: SiteConfig
}

const STATUSES: ListingStatus[] = ['available', 'paused', 'rented']
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function parseAreaM2(listing: Listing): number | null {
  if (typeof listing.areaM2 === 'number' && Number.isFinite(listing.areaM2)) {
    return listing.areaM2
  }
  const match = listing.areaLabel.match(/(\d+(?:\.\d+)?)\s*m/i)
  return match ? Number(match[1]) : null
}

function inferFurnished(listing: Listing): boolean {
  if (typeof listing.furnished === 'boolean') return listing.furnished
  const note = listing.furnishedNote.toLowerCase()
  if (note.includes('sin amueblar')) return false
  return note.includes('amueblad')
}

function parseCoord(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function normalizeAvailableFrom(value: unknown, fallback = 'Inmediata'): string {
  const raw = String(value ?? '').trim()
  if (!raw) return fallback
  if (/^inmediata$/i.test(raw)) return 'Inmediata'
  if (DATE_PATTERN.test(raw)) return raw
  return raw.slice(0, 40)
}

function normalizeNearbyPoints(input: unknown, fallback: NearbyPoint[] = []): NearbyPoint[] {
  if (!Array.isArray(input)) return fallback
  return input
    .map((item) => {
      const point = (item ?? {}) as Partial<NearbyPoint>
      return {
        name: String(point.name ?? '').trim(),
        lat: parseCoord(point.lat),
        lng: parseCoord(point.lng),
        nameEn: String(point.nameEn ?? '').trim() || undefined,
      }
    })
    .filter((point) => point.name)
}

export function normalizeProperty(input: Partial<CatalogProperty> & Partial<Listing>): CatalogProperty {
  const title = (input.title ?? '').trim() || 'Propiedad sin título'
  const seed = seedListingBySlug((input.slug ?? '').trim())
  const bedrooms = Number.isFinite(Number(input.bedrooms)) ? Number(input.bedrooms) : 0
  const bathrooms = Number.isFinite(Number(input.bathrooms)) ? Number(input.bathrooms) : 1
  const unitType: UnitType =
    input.unitType === 'loft' || input.unitType === '1' || input.unitType === '2'
      ? input.unitType
      : bedrooms <= 0
        ? 'loft'
        : bedrooms === 1
          ? '1'
          : '2'
  const bedroomsLabel =
    input.bedroomsLabel?.trim() ||
    (bedrooms <= 0 ? 'Loft' : bedrooms === 1 ? '1 recámara' : `${bedrooms} recámaras`)
  const parsedArea = input.areaM2 === null || input.areaM2 === undefined ? Number.NaN : Number(input.areaM2)
  const areaM2 = Number.isFinite(parsedArea)
    ? parsedArea
    : parseAreaM2({ ...(input as Listing), areaLabel: input.areaLabel ?? '' })
  const bathroomsLabel = bathrooms === 1 ? '1 baño' : `${bathrooms} baños`
  const areaLabel =
    input.areaLabel?.trim() ||
    [bedroomsLabel, bathroomsLabel, areaM2 ? `${areaM2} m²` : null].filter(Boolean).join(' · ')
  const status: ListingStatus = STATUSES.includes(input.status as ListingStatus)
    ? (input.status as ListingStatus)
    : 'available'
  const description = Array.isArray(input.description)
    ? input.description.map((paragraph) => String(paragraph).trim()).filter(Boolean)
    : String(input.description ?? '')
        .split(/\n{2,}/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
  const amenities = Array.isArray(input.amenities)
    ? input.amenities.map((item) => String(item).trim()).filter(Boolean)
    : String(input.amenities ?? '')
        .split(/\n|,/)
        .map((item) => item.trim())
        .filter(Boolean)
  const images: ListingImage[] = Array.isArray(input.images)
    ? input.images
        .map((image, index) => {
          const src = sanitizeMediaUrl(image?.src)
          const fallback = sanitizeMediaUrl(image?.fallback)
          return {
            src,
            fallback: fallback || undefined,
            alt: image?.alt?.trim() || `${title}, fotografía ${index + 1}`,
            altEn: image?.altEn?.trim() || undefined,
          }
        })
        .filter((image) => image.src)
    : []
  const minStay = input.minStay?.trim() || '12 meses'
  const requirements = input.requirements?.trim() || 'Aval o póliza jurídica, según el arrendador'
  const furnished = typeof input.furnished === 'boolean' ? input.furnished : inferFurnished(input as Listing)
  const furnishedNote =
    input.furnishedNote?.trim() ||
    (furnished ? 'Departamento amueblado.' : 'Consulta opciones de mobiliario al agendar tu visita.')
  const highlights =
    Array.isArray(input.highlights) && input.highlights.length > 0
      ? input.highlights
      : [`Estancia mínima: ${minStay}`, requirements, furnished ? 'Amueblado' : 'Sin amueblar']
  const lat = input.lat === undefined ? (seed?.lat ?? null) : parseCoord(input.lat)
  const lng = input.lng === undefined ? (seed?.lng ?? null) : parseCoord(input.lng)
  const nearbyPoints =
    input.nearbyPoints === undefined
      ? (seed?.nearbyPoints ?? [])
      : normalizeNearbyPoints(input.nearbyPoints, seed?.nearbyPoints ?? [])

  return {
    slug: (input.slug ?? '').trim() || slugify(title),
    title,
    zone: (input.zone ?? '').trim() || 'Ciudad de México',
    neighborhood: (input.neighborhood ?? '').trim() || (input.zone ?? '').trim() || 'Ciudad de México',
    address: (input.address ?? '').trim() || (input.neighborhood ?? '').trim() || title,
    unitType,
    bedroomsLabel,
    bedrooms,
    bathrooms,
    areaLabel,
    price: Number.isFinite(Number(input.price)) ? Number(input.price) : 0,
    petFriendly: typeof input.petFriendly === 'boolean' ? input.petFriendly : (seed?.petFriendly ?? false),
    parkingAvailable: input.parkingAvailable ?? false,
    parkingNote: input.parkingNote?.trim() || 'Consulta disponibilidad de estacionamiento al agendar tu visita.',
    maintenanceIncluded: input.maintenanceIncluded ?? false,
    furnishedNote,
    petNote: input.petNote?.trim() || 'Confirma condiciones para mascotas al agendar la visita.',
    highlights,
    amenities,
    summary: input.summary?.trim() || description[0] || title,
    description: description.length > 0 ? description : [title],
    images,
    featured: Boolean(input.featured),
    status,
    minStay,
    requirements,
    furnished,
    areaM2: Number.isFinite(areaM2) ? areaM2 : null,
    promoBadge: input.promoBadge?.trim() || undefined,
    promoDetails: input.promoDetails?.trim() || undefined,
    availableFrom: normalizeAvailableFrom(input.availableFrom, seed?.availableFrom || 'Inmediata'),
    lat,
    lng,
    nearbyPoints,
    titleEn: input.titleEn?.trim() || undefined,
    neighborhoodEn: input.neighborhoodEn?.trim() || undefined,
    addressEn: input.addressEn?.trim() || undefined,
    bedroomsLabelEn: input.bedroomsLabelEn?.trim() || undefined,
    areaLabelEn: input.areaLabelEn?.trim() || undefined,
    parkingNoteEn: input.parkingNoteEn?.trim() || undefined,
    furnishedNoteEn: input.furnishedNoteEn?.trim() || undefined,
    petNoteEn: input.petNoteEn?.trim() || undefined,
    highlightsEn: normalizeStringList(input.highlightsEn),
    amenitiesEn: normalizeStringList(input.amenitiesEn),
    summaryEn: input.summaryEn?.trim() || undefined,
    descriptionEn: normalizeStringList(input.descriptionEn, true),
    minStayEn: input.minStayEn?.trim() || undefined,
    requirementsEn: input.requirementsEn?.trim() || undefined,
    promoBadgeEn: input.promoBadgeEn?.trim() || undefined,
    promoDetailsEn: input.promoDetailsEn?.trim() || undefined,
  }
}

function normalizeStringList(input: unknown, paragraphs = false): string[] | undefined {
  if (!Array.isArray(input) && typeof input !== 'string') return undefined
  const values = Array.isArray(input)
    ? input.map((item) => String(item).trim()).filter(Boolean)
    : String(input)
        .split(paragraphs ? /\n{2,}/ : /\n|,/)
        .map((item) => item.trim())
        .filter(Boolean)
  return values.length > 0 ? values : undefined
}

export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

export function seedCatalog(): CatalogData {
  return {
    listings: listings.map((listing) =>
      normalizeProperty({
        ...listing,
        status: listing.status ?? 'available',
        minStay: listing.minStay ?? '12 meses',
        requirements: listing.requirements ?? 'Aval o póliza jurídica, según el arrendador',
        furnished: listing.furnished ?? inferFurnished(listing),
        areaM2: listing.areaM2 ?? parseAreaM2(listing),
        promoBadge: listing.promoBadge,
        promoDetails: listing.promoDetails,
      }),
    ),
    siteConfig: { ...defaultSiteConfig },
  }
}

function normalizeCatalog(input: unknown): CatalogData {
  const data = (input ?? {}) as Partial<CatalogData>
  const source = Array.isArray(data.listings) ? data.listings : seedCatalog().listings
  return {
    listings: source.map((listing) => normalizeProperty(listing)),
    siteConfig: mergeSiteConfig(data.siteConfig),
  }
}

export class CatalogCorruptError extends Error {
  constructor() {
    super('El catálogo guardado no se pudo leer.')
    this.name = 'CatalogCorruptError'
  }
}

async function readCatalogBlob(): Promise<{ found: boolean; payload: unknown }> {
  // Lectura directa por ruta conocida (Simple Operation). Ya no se usa list().
  const payload = await readBlobJson(CATALOG_PATH)
  if (payload !== null) return { found: true, payload }
  return { found: false, payload: null }
}

/**
 * Copia de respaldo del catálogo (admin del 31 dic 2026, textos del sitio del 1 ene 2027),
 * con las fotos de Gran Ciudad servidas desde /public porque las de Blob están bloqueadas.
 */
export function fallbackCatalogData(): CatalogData {
  return normalizeCatalog(fallbackCatalog as unknown)
}

const BLOB_PHOTO_PATTERN =
  /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/properties\/\d+-gran-ciudad-chapultepec-(.+)$/

const GRAN_CIUDAD_LOCAL_PREFIX = '/images/listings/gran-ciudad-chapultepec/'
const GRAN_CIUDAD_PHOTO_DIR = path.join(process.cwd(), 'public/images/listings/gran-ciudad-chapultepec')
const BUILD_GRAN_CIUDAD_PHOTOS = new Set(
  Array.isArray(granCiudadLocalPhotos.files) ? granCiudadLocalPhotos.files.map((name) => String(name)) : [],
)

function granCiudadLocalFilename(src: string): string | null {
  const blobMatch = BLOB_PHOTO_PATTERN.exec(src)
  if (blobMatch?.[1]) return blobMatch[1]
  if (src.startsWith(GRAN_CIUDAD_LOCAL_PREFIX)) return src.slice(GRAN_CIUDAD_LOCAL_PREFIX.length)
  return null
}

function granCiudadPhotoAvailable(filename: string): boolean {
  if (!filename || filename.includes('/') || filename.includes('\\') || filename.includes('..')) {
    return false
  }
  if (BUILD_GRAN_CIUDAD_PHOTOS.has(filename)) return true
  try {
    return existsSync(path.join(GRAN_CIUDAD_PHOTO_DIR, filename))
  } catch {
    return false
  }
}

/**
 * Mientras Blob esté bloqueado, las fotos subidas a Blob no cargan.
 * Usa la copia local solo si el archivo existía en public/ al build (o existe ahora).
 * Si falta, se omite y el sitio muestra /images/placeholder.svg.
 */
function withLocalBlobPhotos(catalog: CatalogData): CatalogData {
  return {
    ...catalog,
    listings: catalog.listings.map((listing) => ({
      ...listing,
      images: listing.images.flatMap((image) => {
        const filename = granCiudadLocalFilename(image.src)
        if (!filename) return [image]
        if (!granCiudadPhotoAvailable(filename)) return []
        return [{ ...image, src: `${GRAN_CIUDAD_LOCAL_PREFIX}${filename}` }]
      }),
    })),
  }
}

async function readCatalogFromBlob(): Promise<CatalogData | null> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null
  try {
    const stored = await readCatalogBlob()
    if (!stored.found || stored.payload === null) return null
    return normalizeCatalog(stored.payload)
  } catch {
    return null
  }
}

export async function readCatalog(): Promise<CatalogData> {
  if (redisStoreConfigured()) {
    try {
      const cached = await redisGetJson(REDIS_CATALOG_KEY)
      if (cached !== null) return withLocalBlobPhotos(normalizeCatalog(cached))
    } catch {
      // Redis no respondió: seguimos con Blob o el respaldo.
    }

    const fromBlob = await readCatalogFromBlob()
    if (fromBlob) {
      try {
        await redisSetJson(REDIS_CATALOG_KEY, fromBlob)
      } catch {
        // Si no se puede copiar, igual servimos el catálogo de Blob.
      }
      return withLocalBlobPhotos(fromBlob)
    }
    return withLocalBlobPhotos(fallbackCatalogData())
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return seedCatalog()
  }

  const fromBlob = await readCatalogFromBlob()
  return fromBlob ? withLocalBlobPhotos(fromBlob) : withLocalBlobPhotos(fallbackCatalogData())
}

export async function writeCatalog(data: CatalogData): Promise<CatalogData> {
  const catalog = normalizeCatalog(data)
  const payload = JSON.stringify(catalog)

  if (redisStoreConfigured()) {
    await redisSetJson(REDIS_CATALOG_KEY, catalog)
    // Copia de respaldo en Blob, solo si el store responde. Nunca bloquea el guardado.
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      try {
        await put(CATALOG_PATH, payload, {
          allowOverwrite: true,
          contentType: 'application/json',
          addRandomSuffix: false,
          access: 'private',
        })
      } catch {
        // Blob pausado o sin permiso: Redis ya tiene la versión buena.
      }
    }
    return catalog
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error('El almacenamiento de Vercel Blob no está configurado.')
  }

  const options = {
    allowOverwrite: true,
    contentType: 'application/json',
    addRandomSuffix: false,
  } as const

  try {
    await put(CATALOG_PATH, payload, { ...options, access: 'private' })
  } catch {
    await put(CATALOG_PATH, payload, { ...options, access: 'public' })
  }
  return catalog
}

export function uniqueSlug(base: string, existing: CatalogProperty[], currentSlug?: string): string {
  const root = slugify(base) || 'propiedad'
  let slug = root
  let index = 2
  while (existing.some((item) => item.slug === slug && item.slug !== currentSlug)) {
    slug = `${root}-${index}`
    index += 1
  }
  return slug
}

export function publicListings(catalog: CatalogData): CatalogProperty[] {
  return catalog.listings.filter((listing) => listing.status === 'available' && !isRetiredPublicListing(listing))
}

function isRetiredPublicListing(listing: CatalogProperty): boolean {
  const haystack = `${listing.zone} ${listing.title} ${listing.slug}`.toLowerCase()
  return haystack.includes('toreo') || haystack.includes('los pinos') || haystack.includes('los-pinos')
}

export function emailAlertsConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim())
}
