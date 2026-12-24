import { listings as defaultListings, type Listing, type UnitType, type ZoneId } from '../data/listings'

export const ABOVE_BUDGET_VALUE = '35000+'

export type CatalogFilters = {
  zona: string
  tipo: string
  max: string
  q: string
  mascotas: boolean
  estacionamiento: boolean
  mantenimiento: boolean
  orden: string
}

export const emptyFilters: CatalogFilters = {
  zona: '',
  tipo: '',
  max: '',
  q: '',
  mascotas: false,
  estacionamiento: false,
  mantenimiento: false,
  orden: '',
}

export function parseFilters(params: URLSearchParams): CatalogFilters {
  return {
    zona: params.get('zona') ?? '',
    tipo: params.get('tipo') ?? '',
    max: params.get('max') ?? '',
    q: params.get('q') ?? '',
    mascotas: params.get('mascotas') === '1',
    estacionamiento: params.get('estacionamiento') === '1',
    mantenimiento: params.get('mantenimiento') === '1',
    orden: params.get('orden') ?? '',
  }
}

export function filtersToParams(filters: CatalogFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.zona) params.set('zona', filters.zona)
  if (filters.tipo) params.set('tipo', filters.tipo)
  if (filters.max) params.set('max', filters.max)
  if (filters.q.trim()) params.set('q', filters.q.trim())
  if (filters.mascotas) params.set('mascotas', '1')
  if (filters.estacionamiento) params.set('estacionamiento', '1')
  if (filters.mantenimiento) params.set('mantenimiento', '1')
  if (filters.orden) params.set('orden', filters.orden)
  return params
}

export function matchesFilters(listing: Listing, filters: CatalogFilters): boolean {
  if (filters.zona && listing.zone !== (filters.zona as ZoneId)) return false
  if (filters.tipo && listing.unitType !== (filters.tipo as UnitType)) return false
  if (filters.max) {
    if (filters.max === ABOVE_BUDGET_VALUE) {
      if (listing.price <= 35000) return false
    } else {
      const max = Number(filters.max)
      if (!Number.isNaN(max) && listing.price > max) return false
    }
  }
  if (filters.mascotas && !listing.petFriendly) return false
  if (filters.estacionamiento && !listing.parkingAvailable) return false
  if (filters.mantenimiento && !listing.maintenanceIncluded) return false
  if (filters.q.trim()) {
    const haystack = [
      listing.title,
      listing.zone,
      listing.neighborhood,
      listing.address,
      listing.bedroomsLabel,
      listing.summary,
    ]
      .join(' ')
      .toLowerCase()
    if (!haystack.includes(filters.q.trim().toLowerCase())) return false
  }
  return true
}

export function filterListings(filters: CatalogFilters, source: Listing[] = defaultListings): Listing[] {
  const result = source.filter((listing) => matchesFilters(listing, filters))
  if (filters.orden === 'precio-asc') {
    return [...result].sort((a, b) => a.price - b.price)
  }
  if (filters.orden === 'precio-desc') {
    return [...result].sort((a, b) => b.price - a.price)
  }
  return result
}

export function catalogPath(filters: CatalogFilters): string {
  const params = filtersToParams(filters)
  const query = params.toString()
  return query ? `/hogares?${query}` : '/hogares'
}
