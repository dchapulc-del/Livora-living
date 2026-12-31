import { useEffect, useRef } from 'react'
import type { NearbyPoint } from '../data/listings'
import { useLanguage } from '../i18n/useLanguage'
import { escapeHtml } from '../lib/safeUrl'
import 'leaflet/dist/leaflet.css'

type PropertyMapProps = {
  title: string
  address: string
  lat?: number | null
  lng?: number | null
  nearbyPoints?: NearbyPoint[]
  className?: string
}

export function PropertyMap({
  title,
  address,
  lat,
  lng,
  nearbyPoints = [],
  className = '',
}: PropertyMapProps) {
  const { t } = useLanguage()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const hasCoords = typeof lat === 'number' && typeof lng === 'number'
  const nearbyKey = JSON.stringify(nearbyPoints)

  useEffect(() => {
    if (!hasCoords || !containerRef.current) return undefined
    let cancelled = false
    let map: import('leaflet').Map | null = null

    async function setup() {
      const leaflet = await import('leaflet')
      if (cancelled || !containerRef.current || typeof lat !== 'number' || typeof lng !== 'number') return

      const instance = leaflet.map(containerRef.current, {
        scrollWheelZoom: false,
        attributionControl: true,
      }).setView([lat, lng], 15)
      map = instance

      if (cancelled) {
        instance.remove()
        return
      }

      leaflet
        .tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          maxZoom: 19,
        })
        .addTo(instance)

      const buildingIcon = leaflet.divIcon({
        className: '',
        html: '<span style="display:block;width:14px;height:14px;border-radius:999px;background:#111;border:2px solid #fff;box-shadow:0 0 0 1px #111"></span>',
        iconSize: [14, 14],
        iconAnchor: [7, 7],
      })
      const nearbyIcon = leaflet.divIcon({
        className: '',
        html: '<span style="display:block;width:10px;height:10px;border-radius:999px;background:#5c5c57;border:2px solid #fff"></span>',
        iconSize: [10, 10],
        iconAnchor: [5, 5],
      })

      leaflet.marker([lat, lng], { icon: buildingIcon }).addTo(instance).bindPopup(escapeHtml(title))

      const bounds = leaflet.latLngBounds([[lat, lng]])
      for (const point of nearbyPoints) {
        if (typeof point.lat !== 'number' || typeof point.lng !== 'number') continue
        leaflet.marker([point.lat, point.lng], { icon: nearbyIcon }).addTo(instance).bindPopup(escapeHtml(point.name))
        bounds.extend([point.lat, point.lng])
      }
      if (!cancelled && nearbyPoints.some((point) => typeof point.lat === 'number' && typeof point.lng === 'number')) {
        instance.fitBounds(bounds.pad(0.18))
      }
    }

    void setup()
    return () => {
      cancelled = true
      map?.remove()
      map = null
    }
    // nearbyKey captures nearbyPoints without retriggering on a new array identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasCoords, lat, lng, nearbyKey, title])

  if (!hasCoords) {
    return (
      <section className={`border border-line bg-white px-5 py-5 ${className}`.trim()}>
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted">{t('location')}</p>
        <h2 className="mt-2 font-display text-2xl text-ink">{t('howToGetThere')}</h2>
        <p className="mt-2 text-sm leading-7 text-muted">{address}</p>
      </section>
    )
  }

  const mapsUrl = `https://www.google.com/maps?q=${lat},${lng}`

  return (
    <section className={className}>
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">{t('location')}</p>
          <h2 className="mt-2 font-display text-2xl text-ink">{t('mapTitle')}</h2>
          <p className="mt-1.5 text-sm text-muted">{address}</p>
        </div>
        <a
          href={mapsUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex border border-ink px-4 py-2.5 text-sm text-ink"
        >
          {t('openMaps')}
        </a>
      </div>
      <div ref={containerRef} className="mt-4 h-[280px] w-full border border-line bg-stone sm:h-[320px] lg:h-[340px]" />
      {nearbyPoints.length > 0 ? (
        <ul className="mt-3 grid gap-1.5 text-sm text-muted sm:grid-cols-2">
          {nearbyPoints.map((point) => (
            <li key={`${point.name}-${point.lat}-${point.lng}`} className="border-b border-line py-2">
              {point.name}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}
