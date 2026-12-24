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
}

export const STATUS_LABELS: Record<ListingStatus, string> = {
  available: 'Disponible',
  paused: 'Pausada',
  rented: 'Rentada',
}
