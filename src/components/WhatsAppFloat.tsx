import { useLocation } from 'react-router-dom'
import { useSiteData } from '../context/useSiteData'
import { defaultWhatsappMessage, whatsappHref } from '../data/contact'
import { getListing } from '../data/listings'
import { useLanguage } from '../i18n/useLanguage'
import { localizeListing } from '../i18n/listingCopy'
import { stripLocalePrefix } from '../i18n/locale'
import { trackWhatsappClick } from '../lib/analytics'

export function WhatsAppFloat() {
  const location = useLocation()
  const { listings, siteConfig } = useSiteData()
  const { locale, t } = useLanguage()
  const path = stripLocalePrefix(location.pathname)
  const listingSlug = path.startsWith('/hogares/')
    ? decodeURIComponent(path.slice('/hogares/'.length).split('/')[0] ?? '')
    : ''
  const rawListing = listingSlug ? getListing(listingSlug, listings) : undefined
  const listing = rawListing ? localizeListing(rawListing, locale) : undefined
  const message = defaultWhatsappMessage({
    listingTitle: listing?.title,
    brandName: siteConfig.brandName,
    locale,
  })
  const href = whatsappHref(message, siteConfig.whatsapp)
  if (!href) return null

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={listing ? `${t('whatsappAriaListing')} ${listing.title}` : t('whatsappAria')}
      onClick={() => trackWhatsappClick({ listingTitle: listing?.title, listingSlug: listing?.slug })}
      className="fixed right-4 bottom-4 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-ink text-paper shadow-[0_10px_30px_rgba(17,17,17,0.18)] transition hover:opacity-90 sm:right-6 sm:bottom-6"
      style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 fill-current">
        <path d="M19.05 4.91A9.82 9.82 0 0 0 12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.27-1.38a9.86 9.86 0 0 0 4.77 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.91-7.01Zm-7.01 15.24h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.13.82.84-3.05-.2-.31a8.18 8.18 0 0 1-1.26-4.37c0-4.54 3.7-8.23 8.25-8.23 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.82c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.12-.17.25-.64.8-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.42h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.24 3.74 1.49.64 1.89.7 2.57.59.41-.06 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.10-.23-.17-.48-.29Z" />
      </svg>
    </a>
  )
}
