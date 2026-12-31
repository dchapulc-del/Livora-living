import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { AvailabilityBadge } from '../components/AvailabilityBadge'
import { DocumentTitle } from '../components/DocumentTitle'
import { DownloadListingPdfButton } from '../components/DownloadListingPdfButton'
import { InquiryForm } from '../components/InquiryForm'
import { LocaleLink } from '../components/LocaleLink'
import { PropertyMap } from '../components/PropertyMap'
import { SafeImage } from '../components/SafeImage'
import { ShareListing } from '../components/ShareListing'
import { useSiteData } from '../context/useSiteData'
import { formatPrice, getListing, type Listing } from '../data/listings'
import type { SiteConfig } from '../data/site'
import { useLanguage } from '../i18n/useLanguage'
import { localizeListing } from '../i18n/listingCopy'

export function DetailPage() {
  const { slug } = useParams()
  const { listings, siteConfig } = useSiteData()
  const { locale, t } = useLanguage()
  const listing = slug ? getListing(slug, listings) : undefined

  if (!listing) {
    return (
      <main className="mx-auto max-w-3xl px-5 pb-20 pt-32 text-center">
        <DocumentTitle title={`${t('homeNotFoundTitle')} | ${siteConfig.brandName}`} />
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted">{siteConfig.brandName}</p>
        <h1 className="mt-3 font-display text-3xl md:text-4xl">{t('homeNotFoundTitle')}</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted">{t('homeNotFoundCopy')}</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <LocaleLink to="/hogares" className="bg-ink px-5 py-3 text-sm text-paper">
            {t('viewHomes')}
          </LocaleLink>
          <LocaleLink to="/" className="border border-ink px-5 py-3 text-sm text-ink">
            {t('backHome')}
          </LocaleLink>
        </div>
      </main>
    )
  }

  return <DetailView key={listing.slug} listing={localizeListing(listing, locale)} siteConfig={siteConfig} />
}

function DetailView({ listing, siteConfig }: { listing: Listing; siteConfig: SiteConfig }) {
  const { locale, t } = useLanguage()
  const brandName = siteConfig.brandName
  const [active, setActive] = useState(0)
  const [lightbox, setLightbox] = useState(false)
  const image = listing.images[active] ?? listing.images[0] ?? {
    src: '/images/placeholder.svg',
    alt: listing.title,
  }
  const imageCount = Math.max(listing.images.length, 1)

  useEffect(() => {
    if (!lightbox) return undefined
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightbox(false)
      if (event.key === 'ArrowRight') {
        setActive((current) => (current + 1) % imageCount)
      }
      if (event.key === 'ArrowLeft') {
        setActive((current) => (current - 1 + imageCount) % imageCount)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [imageCount, lightbox])

  return (
    <main className="mx-auto max-w-6xl px-5 pb-14 pt-24 lg:px-8">
      <DocumentTitle title={`${listing.title} | ${brandName}`} />
      <LocaleLink to="/hogares" className="text-sm text-muted hover:text-ink">
        {t('backToHomes')}
      </LocaleLink>

      <div className="mt-4 flex flex-col gap-6 lg:grid lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:gap-x-8">
        <div className="contents lg:col-start-1 lg:flex lg:flex-col lg:gap-5">
          <div className="order-1 min-w-0">
            <button
              type="button"
              className="block w-full overflow-hidden bg-stone"
              onClick={() => setLightbox(true)}
            >
              <div className="aspect-[4/3]">
                <SafeImage
                  src={image.src}
                  fallback={image.fallback}
                  alt={image.alt}
                  className="h-full w-full object-cover"
                />
              </div>
            </button>
            <div className="mt-2.5 grid grid-cols-4 gap-2 sm:grid-cols-6">
              {(listing.images.length > 0 ? listing.images : [image]).map((item, index) => (
                <button
                  key={`${item.src}-${index}`}
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={`${t('photoAlt')} ${index + 1} ${t('of')} ${listing.title}`}
                  className={`overflow-hidden border ${index === active ? 'border-ink' : 'border-line'}`}
                >
                  <div className="aspect-square">
                    <SafeImage
                      src={item.src}
                      fallback={item.fallback}
                      alt={item.alt}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>

          <PropertyMap
            className="order-2 min-w-0"
            title={listing.title}
            address={listing.address}
            lat={listing.lat}
            lng={listing.lng}
            nearbyPoints={listing.nearbyPoints}
          />

          <div className="order-4 min-w-0">
            <h2 className="font-display text-2xl text-ink">{t('amenities')}</h2>
            <ul className="mt-3 grid gap-1.5 text-sm text-muted sm:grid-cols-2">
              {listing.amenities.map((amenity) => (
                <li key={amenity} className="border-b border-line py-2">
                  {amenity}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="order-3 min-w-0 lg:col-start-2 lg:row-start-1">
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">
            {listing.zone} · {listing.neighborhood}
          </p>
          <h1 className="mt-2 font-display text-3xl leading-tight text-ink md:text-4xl">
            {listing.title}
          </h1>
          <p className="mt-3 text-2xl text-ink">
            {formatPrice(listing.price, locale)}
            <span className="text-base text-muted"> {t('perMonth')}</span>
          </p>
          {listing.promoBadge?.trim() || listing.promoDetails?.trim() ? (
            <div className="mt-4 border border-line bg-stone px-4 py-3.5">
              <p className="text-[11px] uppercase tracking-[0.18em] text-muted">{t('promo')}</p>
              {listing.promoBadge?.trim() ? (
                <p className="mt-1.5 font-display text-xl leading-snug text-ink">{listing.promoBadge}</p>
              ) : null}
              {listing.promoDetails?.trim() ? (
                <p className="mt-1.5 text-sm leading-6 text-muted">{listing.promoDetails}</p>
              ) : null}
            </div>
          ) : null}
          <div className="mt-3">
            <AvailabilityBadge availableFrom={listing.availableFrom} />
          </div>
          <p className="mt-2.5 text-sm text-muted">{listing.areaLabel}</p>
          <p className="mt-1.5 text-sm text-muted">{listing.address}</p>
          <div className="mt-4">
            <DownloadListingPdfButton listing={listing} siteConfig={siteConfig} />
          </div>
          <ShareListing title={listing.title} brandName={brandName} listing={listing} />

          <div className="mt-4 flex flex-wrap gap-2">
            {listing.highlights.map((item) => (
              <span key={item} className="border border-line px-3 py-1.5 text-xs text-ink">
                {item}
              </span>
            ))}
          </div>

          <div className="mt-5 space-y-3 text-sm leading-7 text-muted">
            {listing.description.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-5 border border-line bg-stone px-4 py-3.5">
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">{t('leaseRequirement')}</p>
            <p className="mt-1.5 text-sm leading-6 text-ink">
              {listing.requirements?.trim() || t('defaultRequirement')}
            </p>
          </div>

          <section className="mt-6 border-y border-line py-5">
            <h2 className="font-display text-2xl text-ink">{t('breakdownTitle')}</h2>
            <dl className="mt-4 grid gap-3 text-sm">
              <div>
                <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">{t('monthlyRent')}</dt>
                <dd className="mt-1 text-ink">{formatPrice(listing.price, locale)} {t('perMonth')}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">{t('maintenance')}</dt>
                <dd className="mt-1 text-ink">
                  {listing.maintenanceIncluded ? t('maintenanceYes') : t('maintenanceNo')}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">{t('depositContract')}</dt>
                <dd className="mt-1 text-ink">
                  {t('depositCopy')} {listing.minStay?.trim() || (locale === 'en' ? '12 months' : '12 meses')}.
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">{t('parking')}</dt>
                <dd className="mt-1 text-ink">{listing.parkingNote}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">{t('pets')}</dt>
                <dd className="mt-1 text-ink">{listing.petNote}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">{t('furniture')}</dt>
                <dd className="mt-1 text-ink">{listing.furnishedNote}</dd>
              </div>
            </dl>
          </section>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:mt-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">{t('visitContact')}</p>
          <h2 className="mt-2 font-display text-3xl text-ink">{t('scheduleOrWrite')}</h2>
          <p className="mt-3 max-w-md text-sm leading-7 text-muted">
            {t('detailContactCopy')} {listing.title} {t('detailContactCopyEnd')}
          </p>
        </div>
        <InquiryForm listingTitle={listing.title} listingSlug={listing.slug} />
      </div>

      {lightbox ? (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/90 p-4"
          onClick={() => setLightbox(false)}
        >
          <button
            type="button"
            className="absolute right-5 top-5 text-sm text-white"
            onClick={() => setLightbox(false)}
          >
            {t('close')}
          </button>
          <button
            type="button"
            className="absolute left-5 top-1/2 -translate-y-1/2 text-sm text-white"
            onClick={(event) => {
              event.stopPropagation()
              setActive((current) => (current - 1 + imageCount) % imageCount)
            }}
          >
            {t('previous')}
          </button>
          <button
            type="button"
            className="absolute right-5 top-1/2 -translate-y-1/2 text-sm text-white"
            onClick={(event) => {
              event.stopPropagation()
              setActive((current) => (current + 1) % imageCount)
            }}
          >
            {t('next')}
          </button>
          <div className="max-h-[88vh] max-w-5xl" onClick={(event) => event.stopPropagation()}>
            <SafeImage
              src={image.src}
              fallback={image.fallback}
              alt={image.alt}
              className="max-h-[88vh] w-full object-contain"
            />
          </div>
        </div>
      ) : null}
    </main>
  )
}
