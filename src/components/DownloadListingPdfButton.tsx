import { useState } from 'react'
import type { Listing } from '../data/listings'
import type { SiteConfig } from '../data/site'
import { useLanguage } from '../i18n/useLanguage'
import { trackPdfDownload } from '../lib/analytics'

type DownloadListingPdfButtonProps = {
  listing: Listing
  siteConfig: SiteConfig
  label?: string
  busyLabel?: string
  className?: string
  trackDownload?: boolean
}

export function DownloadListingPdfButton({
  listing,
  siteConfig,
  label,
  busyLabel,
  className = 'bg-ink px-4 py-2.5 text-sm text-paper disabled:opacity-50',
  trackDownload = true,
}: DownloadListingPdfButtonProps) {
  const { locale, t } = useLanguage()
  const [downloading, setDownloading] = useState(false)
  const [error, setError] = useState('')
  const buttonLabel = label ?? t('downloadPdf')
  const buttonBusy = busyLabel ?? t('preparingPdf')

  async function downloadPdf() {
    setError('')
    setDownloading(true)
    try {
      const { downloadListingPdf } = await import('../lib/listingPdf')
      await downloadListingPdf(listing, siteConfig, locale)
      if (trackDownload) {
        trackPdfDownload({ listingTitle: listing.title, listingSlug: listing.slug })
      }
    } catch {
      setError(t('pdfError'))
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => void downloadPdf()}
        disabled={downloading}
        aria-busy={downloading}
        className={className}
      >
        {downloading ? buttonBusy : buttonLabel}
      </button>
      {error ? <p className="mt-2 text-sm text-muted">{error}</p> : null}
    </div>
  )
}
