import { useState } from 'react'
import type { Listing } from '../data/listings'
import { useLanguage } from '../i18n/useLanguage'
import { trackWhatsappClick } from '../lib/analytics'

type ShareListingProps = {
  title: string
  brandName: string
  listing: Listing
}

export function ShareListing({ title, brandName, listing }: ShareListingProps) {
  const { t } = useLanguage()
  const [copied, setCopied] = useState(false)
  const url = typeof window === 'undefined' ? '' : window.location.href
  const text = `${title} en ${brandName}`

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  async function shareNative() {
    if (!navigator.share) {
      await copyLink()
      return
    }
    try {
      await navigator.share({ title: text, text, url })
    } catch {
      // El visitante canceló el diálogo de compartir.
    }
  }

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => void shareNative()} className="border border-ink px-4 py-2.5 text-sm text-ink">
          {t('share')}
        </button>
        <button type="button" onClick={() => void copyLink()} className="border border-line px-4 py-2.5 text-sm text-ink">
          {copied ? t('linkCopied') : t('copyLink')}
        </button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`}
          target="_blank"
          rel="noreferrer"
          className="border border-line px-4 py-2.5 text-sm text-ink"
          onClick={() => trackWhatsappClick({ listingTitle: listing.title, listingSlug: listing.slug })}
        >
          WhatsApp
        </a>
      </div>
    </div>
  )
}
