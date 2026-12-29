import type { ListingImage, ListingStatus, NearbyPoint } from '../data/listings'
import { compressImage, type CompressKind } from './compressImage'
import { defaultSiteConfig, mergeSiteConfig, type SiteConfig } from '../data/site'
import type { AnalyticsRange, AnalyticsSummary } from '../lib/analyticsEvents'
import type {
  AdminCatalog,
  AdminLead,
  AdminLeadsResponse,
  AdminProperty,
  AdminSession,
  LeadStatus,
  PropertyDraft,
} from './types'

async function parseResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type') ?? ''
  if (!contentType.includes('application/json')) {
    throw new Error('No se pudo conectar con el servidor del panel.')
  }
  const data = (await response.json().catch(() => ({}))) as T & { error?: string }
  if (!response.ok) {
    throw new Error(data.error || 'No se pudo completar la solicitud.')
  }
  return data
}

export async function fetchSession(): Promise<AdminSession> {
  const response = await fetch('/api/auth/me', { credentials: 'include', cache: 'no-store' })
  return parseResponse<AdminSession>(response)
}

export async function login(email: string, password: string): Promise<void> {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  await parseResponse(response)
}

export async function logout(): Promise<void> {
  const response = await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'include',
  })
  await parseResponse(response)
}

export async function fetchAdminCatalog(): Promise<AdminCatalog> {
  const response = await fetch('/api/admin/catalog', { credentials: 'include', cache: 'no-store' })
  const data = await parseResponse<AdminCatalog>(response)
  return {
    listings: data.listings ?? [],
    siteConfig: mergeSiteConfig(data.siteConfig ?? defaultSiteConfig),
    storageConfigured: Boolean(data.storageConfigured),
    emailAlertsConfigured: Boolean(data.emailAlertsConfigured),
  }
}

export async function createProperty(property: Partial<AdminProperty>): Promise<AdminProperty> {
  const response = await fetch('/api/admin/properties', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(property),
  })
  const data = await parseResponse<{ property: AdminProperty }>(response)
  return data.property
}

export async function updateProperty(property: Partial<AdminProperty> & { slug: string }): Promise<AdminProperty> {
  const response = await fetch('/api/admin/properties', {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(property),
  })
  const data = await parseResponse<{ property: AdminProperty }>(response)
  return data.property
}

export async function deleteProperty(slug: string): Promise<void> {
  const response = await fetch('/api/admin/properties', {
    method: 'DELETE',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug }),
  })
  await parseResponse(response)
}

export async function fetchAdminLeads(): Promise<AdminLeadsResponse> {
  const response = await fetch('/api/admin/leads', { credentials: 'include', cache: 'no-store' })
  const data = await parseResponse<AdminLeadsResponse>(response)
  return {
    leads: normalizeAdminLeads(data.leads),
    newCount: data.newCount ?? 0,
    storageConfigured: Boolean(data.storageConfigured),
    emailAlertsConfigured: Boolean(data.emailAlertsConfigured),
    webhookAlertsConfigured: Boolean(data.webhookAlertsConfigured),
  }
}

function normalizeAdminLeads(leads: AdminLead[] | undefined): AdminLead[] {
  return (leads ?? []).map((lead) => ({
    ...lead,
    telefono: lead.telefono ?? '',
    correo: lead.correo ?? '',
    fechaMudanza: lead.fechaMudanza ?? '',
    plazo: lead.plazo ?? '',
    mensaje: lead.mensaje ?? '',
    listingSlug: lead.listingSlug ?? '',
    listingTitle: lead.listingTitle ?? '',
    sourcePath: lead.sourcePath ?? '',
    notas: lead.notas ?? '',
    fechaSeguimiento: lead.fechaSeguimiento ?? '',
  }))
}

export async function createAdminLead(payload: {
  nombre: string
  telefono?: string
  correo?: string
  listingSlug?: string
  listingTitle?: string
  source?: string
  fechaMudanza?: string
  status?: LeadStatus
  fechaSeguimiento?: string
  notas?: string
}): Promise<AdminLeadsResponse & { lead: AdminLead }> {
  const response = await fetch('/api/admin/leads', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await parseResponse<{ lead: AdminLead; leads: AdminLead[]; newCount: number }>(response)
  const lead = normalizeAdminLeads(data.lead ? [data.lead] : [])[0]
  if (!lead) {
    throw new Error('No se pudo guardar el lead.')
  }
  return {
    lead,
    leads: normalizeAdminLeads(data.leads),
    newCount: data.newCount ?? 0,
    storageConfigured: true,
    emailAlertsConfigured: false,
    webhookAlertsConfigured: false,
  }
}

export async function updateLeadStatus(id: string, status: LeadStatus): Promise<AdminLeadsResponse> {
  return patchLead({ id, status })
}

export async function updateLeadFollowUp(
  id: string,
  payload: { notas: string; fechaSeguimiento: string },
): Promise<AdminLeadsResponse> {
  return patchLead({ id, ...payload })
}

async function patchLead(body: {
  id: string
  status?: LeadStatus
  notas?: string
  fechaSeguimiento?: string
}): Promise<AdminLeadsResponse> {
  const response = await fetch('/api/admin/leads', {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await parseResponse<{ lead: AdminLead; leads: AdminLead[]; newCount: number }>(response)
  return {
    leads: normalizeAdminLeads(data.leads),
    newCount: data.newCount ?? 0,
    storageConfigured: true,
    emailAlertsConfigured: false,
    webhookAlertsConfigured: false,
  }
}

export async function deleteLead(id: string): Promise<AdminLeadsResponse> {
  const response = await fetch('/api/admin/leads', {
    method: 'DELETE',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id }),
  })
  const data = await parseResponse<{ leads: AdminLead[]; newCount: number }>(response)
  return {
    leads: normalizeAdminLeads(data.leads),
    newCount: data.newCount ?? 0,
    storageConfigured: true,
    emailAlertsConfigured: false,
    webhookAlertsConfigured: false,
  }
}

export async function fetchAdminAnalytics(
  range: AnalyticsRange,
): Promise<
  AnalyticsSummary & { storageConfigured: boolean; recordingEnabled: boolean; redisConfigured: boolean }
> {
  const response = await fetch(`/api/admin/leads?view=analytics&range=${encodeURIComponent(range)}`, {
    credentials: 'include',
    cache: 'no-store',
  })
  const data = await parseResponse<
    AnalyticsSummary & {
      storageConfigured?: boolean
      recordingEnabled?: boolean
      redisConfigured?: boolean
    }
  >(response)
  return {
    range: data.range,
    timezone: data.timezone,
    startDay: data.startDay,
    endDay: data.endDay,
    visits: data.visits ?? 0,
    whatsappClicks: data.whatsappClicks ?? 0,
    whatsappRate: data.whatsappRate ?? 0,
    pdfDownloads: data.pdfDownloads ?? 0,
    leads: data.leads ?? 0,
    properties: data.properties ?? [],
    sources: data.sources ?? [],
    campaigns: data.campaigns ?? [],
    storageConfigured: Boolean(data.storageConfigured),
    recordingEnabled: Boolean(data.recordingEnabled),
    redisConfigured: Boolean(data.redisConfigured),
  }
}

export async function saveSettings(siteConfig: SiteConfig): Promise<SiteConfig> {
  const response = await fetch('/api/admin/settings', {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(siteConfig),
  })
  const data = await parseResponse<{ siteConfig: SiteConfig }>(response)
  return mergeSiteConfig(data.siteConfig)
}

export async function uploadImage(
  file: File,
  kind: CompressKind = 'photo',
): Promise<{ url: string; savedLabel: string }> {
  const compressed = await compressImage(file, kind)
  const dataBase64 = await fileToBase64(compressed.file)
  const response = await fetch('/api/admin/upload', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      filename: compressed.file.name,
      contentType: compressed.file.type,
      dataBase64,
    }),
  })
  const data = await parseResponse<{ url: string }>(response)
  return { url: data.url, savedLabel: compressed.savedLabel }
}

function parseNearbyPoints(value: string): NearbyPoint[] {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [name, lat, lng] = line.split('|').map((part) => part.trim())
      const parsedLat = lat ? Number(lat) : Number.NaN
      const parsedLng = lng ? Number(lng) : Number.NaN
      return {
        name: name || line,
        lat: Number.isFinite(parsedLat) ? parsedLat : null,
        lng: Number.isFinite(parsedLng) ? parsedLng : null,
      }
    })
}

function nearbyPointsToText(points?: NearbyPoint[]): string {
  return (points ?? [])
    .map((point) => [point.name, point.lat ?? '', point.lng ?? ''].join(' | '))
    .join('\n')
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result ?? '')
      resolve(result.includes(',') ? (result.split(',').pop() ?? '') : result)
    }
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'))
    reader.readAsDataURL(file)
  })
}

export function propertyToDraft(property?: AdminProperty): PropertyDraft {
  return {
    slug: property?.slug,
    title: property?.title ?? '',
    neighborhood: property?.neighborhood ?? '',
    zone: property?.zone ?? 'Toreo',
    address: property?.address ?? '',
    price: property ? String(property.price) : '',
    bedrooms: property ? String(property.bedrooms) : '1',
    bathrooms: property ? String(property.bathrooms) : '1',
    areaM2: property?.areaM2 != null ? String(property.areaM2) : '',
    minStay: property?.minStay ?? '12 meses',
    requirements: property?.requirements ?? 'Aval o póliza jurídica',
    furnished: property?.furnished ?? false,
    status: property?.status ?? 'available',
    description: property?.description.join('\n\n') ?? '',
    amenities: property?.amenities.join('\n') ?? '',
    images: property?.images ?? [],
    promoBadge: property?.promoBadge ?? '',
    promoDetails: property?.promoDetails ?? '',
    featured: property?.featured ?? false,
    petFriendly: property?.petFriendly ?? false,
    parkingAvailable: property?.parkingAvailable ?? false,
    maintenanceIncluded: property?.maintenanceIncluded ?? false,
    parkingNote: property?.parkingNote ?? '',
    petNote: property?.petNote ?? '',
    furnishedNote: property?.furnishedNote ?? '',
    availableFrom: property?.availableFrom ?? 'Inmediata',
    lat: property?.lat != null ? String(property.lat) : '',
    lng: property?.lng != null ? String(property.lng) : '',
    nearbyPoints: nearbyPointsToText(property?.nearbyPoints),
  }
}

export function draftToProperty(draft: PropertyDraft, current?: AdminProperty): Partial<AdminProperty> {
  const bedrooms = Number(draft.bedrooms) || 0
  const bathrooms = Number(draft.bathrooms) || 1
  const areaM2 = draft.areaM2.trim() ? Number(draft.areaM2) : null
  const images: ListingImage[] = draft.images.map((image, index) => ({
    ...image,
    alt: image.alt || `${draft.title || 'Propiedad'}, fotografía ${index + 1}`,
  }))

  return {
    ...current,
    slug: draft.slug ?? current?.slug,
    title: draft.title.trim(),
    neighborhood: draft.neighborhood.trim(),
    zone: draft.zone.trim(),
    address: draft.address.trim() || draft.neighborhood.trim(),
    price: Number(draft.price) || 0,
    bedrooms,
    bathrooms,
    areaM2: Number.isFinite(areaM2) ? areaM2 : null,
    minStay: draft.minStay.trim() || '12 meses',
    requirements: draft.requirements.trim() || 'Aval o póliza jurídica',
    furnished: draft.furnished,
    furnishedNote:
      draft.furnishedNote.trim() ||
      (draft.furnished
        ? 'Departamento amueblado.'
        : 'Consulta opciones de mobiliario al agendar tu visita.'),
    status: draft.status as ListingStatus,
    description: draft.description
      .split(/\n{2,}/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean),
    amenities: draft.amenities
      .split(/\n|,/)
      .map((item) => item.trim())
      .filter(Boolean),
    images,
    summary: current?.summary || draft.description.split('\n')[0] || draft.title,
    promoBadge: draft.promoBadge.trim(),
    promoDetails: draft.promoDetails.trim(),
    featured: draft.featured,
    petFriendly: draft.petFriendly,
    parkingAvailable: draft.parkingAvailable,
    maintenanceIncluded: draft.maintenanceIncluded,
    parkingNote: draft.parkingNote.trim(),
    petNote: draft.petNote.trim(),
    availableFrom: draft.availableFrom.trim() || 'Inmediata',
    lat: draft.lat.trim() ? Number(draft.lat) : null,
    lng: draft.lng.trim() ? Number(draft.lng) : null,
    nearbyPoints: parseNearbyPoints(draft.nearbyPoints),
  }
}
