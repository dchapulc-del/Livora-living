import { formatPrice, type Listing } from '../data/listings'
import { useLanguage } from '../i18n/useLanguage'
import { AvailabilityBadge } from './AvailabilityBadge'
import { LocaleLink } from './LocaleLink'
import { SafeImage } from './SafeImage'

type ListingCardProps = {
  listing: Listing
}

export function ListingCard({ listing }: ListingCardProps) {
  const { locale, t } = useLanguage()
  const cover = listing.images[0] ?? {
    src: '/images/placeholder.svg',
    alt: listing.title,
  }

  return (
    <article className="group flex flex-col">
      <LocaleLink to={`/hogares/${listing.slug}`} className="block overflow-hidden bg-stone">
        <div className="aspect-[4/5] overflow-hidden">
          <SafeImage
            src={cover.src}
            fallback={cover.fallback}
            alt={cover.alt}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
          />
        </div>
      </LocaleLink>
      <div className="flex flex-1 flex-col border-x border-b border-line px-5 py-5">
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted">{listing.zone}</p>
        <div className="mt-3">
          <AvailabilityBadge availableFrom={listing.availableFrom} />
        </div>
        {listing.promoBadge?.trim() ? (
          <p className="mt-3 inline-flex border border-line px-2.5 py-1 text-[11px] tracking-[0.04em] text-ink">
            {listing.promoBadge}
          </p>
        ) : null}
        <h3 className="mt-2 font-display text-xl leading-snug text-ink">{listing.title}</h3>
        <p className="mt-3 text-sm text-muted">{listing.areaLabel}</p>
        <p className="mt-4 text-base text-ink">
          {formatPrice(listing.price, locale)}
          <span className="text-sm text-muted"> {t('perMonth')}</span>
        </p>
        <LocaleLink
          to={`/hogares/${listing.slug}`}
          className="mt-5 inline-flex text-sm text-ink underline decoration-line underline-offset-4 transition hover:decoration-ink"
        >
          {t('viewHome')}
        </LocaleLink>
      </div>
    </article>
  )
}
