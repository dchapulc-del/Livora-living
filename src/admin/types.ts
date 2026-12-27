import type { Listing, ListingImage, ListingStatus } from '../data/listings'
import type { SiteConfig } from '../data/site'

export type AdminProperty = Listing & {
  status: ListingStatus
  minStay: string
  requirements: string
  furnished: boolean
  areaM2: number | null
}

export type AdminSession = {
  authenticated: boolean
  email: string | null
  storageConfigured: boolean
  authConfigured: boolean
}

export type AdminCatalog = {
  listings: AdminProperty[]
  siteConfig: SiteConfig
  storageConfigured: boolean
  emailAlertsConfigured: boolean
}

export type PropertyDraft = {
  slug?: string
  title: string
  neighborhood: string
  zone: string
  address: string
  price: string
  bedrooms: string
  bathrooms: string
  areaM2: string
  minStay: string
  requirements: string
  furnished: boolean
  status: ListingStatus
  description: string
  amenities: string
  images: ListingImage[]
  promoBadge: string
  promoDetails: string
  featured: boolean
  petFriendly: boolean
  parkingAvailable: boolean
  maintenanceIncluded: boolean
  parkingNote: string
  petNote: string
  furnishedNote: string
  availableFrom: string
  lat: string
  lng: string
  nearbyPoints: string
}

export const STATUS_LABELS: Record<ListingStatus, string> = {
  available: 'Disponible',
  paused: 'Pausada',
  rented: 'Rentada',
}

export const LEAD_STATUSES = ['nuevo', 'contactado', 'visita_agendada', 'cerrado', 'descartado'] as const

export const ADMIN_LEAD_SOURCES = [
  'WhatsApp',
  'Facebook Messenger',
  'Llamada',
  'Referido',
  'Sitio web',
  'Otro',
] as const

export type LeadStatus = (typeof LEAD_STATUSES)[number]
export type AdminLeadSource = (typeof ADMIN_LEAD_SOURCES)[number]

export type ManualLeadDraft = {
  nombre: string
  telefono: string
  correo: string
  listingSlug: string
  listingTitle: string
  source: AdminLeadSource
  fechaMudanza: string
  status: LeadStatus
  fechaSeguimiento: string
  notas: string
}

export type AdminLead = {
  id: string
  createdAt: string
  nombre: string
  telefono: string
  correo: string
  fechaMudanza: string
  plazo: string
  mensaje: string
  listingSlug: string
  listingTitle: string
  sourcePath: string
  status: LeadStatus
  notas: string
  fechaSeguimiento: string
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  utmContent?: string
  referrer?: string
  landingPath?: string
  sourceLabel?: string
}

export type AdminLeadsResponse = {
  leads: AdminLead[]
  newCount: number
  storageConfigured: boolean
  emailAlertsConfigured: boolean
  webhookAlertsConfigured: boolean
}

export type { AnalyticsRange, AnalyticsSummary } from '../lib/analyticsEvents'

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  nuevo: 'Nuevo',
  contactado: 'Contactado',
  visita_agendada: 'Visita agendada',
  cerrado: 'Cerrado',
  descartado: 'Descartado',
}
