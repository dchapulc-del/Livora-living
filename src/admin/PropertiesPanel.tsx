import { useMemo, useState } from 'react'
import { formatPrice, type ListingStatus } from '../data/listings'
import type { SiteConfig } from '../data/site'
import { DownloadListingPdfButton } from '../components/DownloadListingPdfButton'
import { SafeImage } from '../components/SafeImage'
import { STATUS_LABELS, type AdminProperty } from './types'

type PropertiesPanelProps = {
  listings: AdminProperty[]
  siteConfig: SiteConfig
  storageConfigured: boolean
  onCreate: () => void
  onEdit: (property: AdminProperty) => void
  onDelete: (property: AdminProperty) => void
  onStatusChange: (property: AdminProperty, status: ListingStatus) => void
}

export function PropertiesPanel({
  listings,
  siteConfig,
  storageConfigured,
  onCreate,
  onEdit,
  onDelete,
  onStatusChange,
}: PropertiesPanelProps) {
  const [query, setQuery] = useState('')
  const [zone, setZone] = useState('')
  const [status, setStatus] = useState('')

  const zones = useMemo(
    () => Array.from(new Set(listings.map((listing) => listing.zone).filter(Boolean))),
    [listings],
  )

  const filtered = useMemo(() => {
    return listings.filter((listing) => {
      if (zone && listing.zone !== zone) return false
      if (status && listing.status !== status) return false
      if (!query.trim()) return true
      const haystack = [listing.title, listing.zone, listing.neighborhood, listing.address]
        .join(' ')
        .toLowerCase()
      return haystack.includes(query.trim().toLowerCase())
    })
  }, [listings, query, status, zone])

  const totals = {
    total: listings.length,
    available: listings.filter((item) => item.status === 'available').length,
    paused: listings.filter((item) => item.status === 'paused').length,
    rented: listings.filter((item) => item.status === 'rented').length,
  }

  return (
    <main className="px-5 py-8 lg:px-10 lg:py-10">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Catálogo</p>
          <h1 className="mt-3 font-display text-3xl md:text-4xl">Propiedades</h1>
        </div>
        <button type="button" onClick={onCreate} className="bg-ink px-4 py-2.5 text-sm text-paper">
          + Nueva propiedad
        </button>
      </div>

      {!storageConfigured ? (
        <p className="mt-6 border border-line bg-white px-4 py-3 text-sm text-muted">
          El almacenamiento de fotos y catálogo aún no está disponible. Revisa que Vercel Blob esté conectado.
        </p>
      ) : null}

      <div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-4">
        <Summary label="Total" value={totals.total} />
        <Summary label="Disponibles" value={totals.available} />
        <Summary label="Pausadas" value={totals.paused} />
        <Summary label="Rentadas" value={totals.rented} />
      </div>

      <div className="mt-6 grid gap-4 border border-line bg-white p-5 md:grid-cols-3">
        <label>
          <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">Buscar</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Título, colonia o zona"
            className="w-full border border-line bg-paper px-3 py-3 text-sm outline-none focus:border-ink"
          />
        </label>
        <label>
          <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">Colonia / zona</span>
          <select
            value={zone}
            onChange={(event) => setZone(event.target.value)}
            className="w-full border border-line bg-paper px-3 py-3 text-sm outline-none focus:border-ink"
          >
            <option value="">Todas</option>
            {zones.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">Estatus</span>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="w-full border border-line bg-paper px-3 py-3 text-sm outline-none focus:border-ink"
          >
            <option value="">Todos</option>
            <option value="available">Disponible</option>
            <option value="paused">Pausada</option>
            <option value="rented">Rentada</option>
          </select>
        </label>
      </div>

      <div className="mt-8 divide-y divide-line border border-line bg-white">
        {filtered.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-muted">No hay propiedades con esos filtros.</p>
        ) : (
          filtered.map((property) => {
            const cover = property.images[0]
            return (
              <article key={property.slug} className="grid gap-4 px-4 py-4 md:grid-cols-[88px_1fr_auto] md:items-center">
                <div className="aspect-[4/3] overflow-hidden bg-stone md:aspect-square">
                  <SafeImage
                    src={cover?.src ?? '/images/placeholder.svg'}
                    fallback={cover?.fallback}
                    alt={cover?.alt ?? property.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-muted">
                    {property.zone} · {property.neighborhood}
                  </p>
                  <h2 className="mt-1 font-display text-xl leading-snug">{property.title}</h2>
                  {property.promoBadge?.trim() || property.promoDetails?.trim() ? (
                    <p className="mt-2 text-[11px] uppercase tracking-[0.16em] text-muted">
                      Promoción activa
                      {property.promoBadge?.trim() ? ` · ${property.promoBadge}` : ''}
                    </p>
                  ) : null}
                  <p className="mt-2 text-sm text-ink">
                    {formatPrice(property.price)}
                    <span className="text-muted"> / mes</span>
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {(['available', 'paused', 'rented'] as ListingStatus[]).map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => onStatusChange(property, item)}
                        className={`border px-3 py-1.5 text-xs ${
                          property.status === item
                            ? 'border-ink bg-ink text-paper'
                            : 'border-line text-muted hover:border-ink hover:text-ink'
                        }`}
                      >
                        {STATUS_LABELS[item]}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <DownloadListingPdfButton
                    listing={property}
                    siteConfig={siteConfig}
                    label="Ficha PDF"
                    busyLabel="Preparando…"
                    trackDownload={false}
                    className="border border-ink px-3 py-1.5 text-xs text-ink disabled:opacity-50"
                  />
                  <button type="button" className="underline decoration-line underline-offset-4" onClick={() => onEdit(property)}>
                    Editar
                  </button>
                  <button
                    type="button"
                    className="text-muted underline decoration-line underline-offset-4 hover:text-ink"
                    onClick={() => onDelete(property)}
                  >
                    Eliminar
                  </button>
                </div>
              </article>
            )
          })
        )}
      </div>
    </main>
  )
}

function Summary({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-paper px-5 py-5">
      <p className="text-[11px] uppercase tracking-[0.16em] text-muted">{label}</p>
      <p className="mt-2 font-display text-3xl leading-none">{value}</p>
    </div>
  )
}
