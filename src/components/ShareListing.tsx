import { useState } from 'react'
import type { Listing } from '../data/listings'
import type { SiteConfig } from '../data/site'
import { trackPdfDownload, trackWhatsappClick } from '../lib/analytics'
import { downloadListingPdf } from '../lib/listingPdf'

type ShareListingProps = {
  title: string
  brandName: string
  listing: Listing
  siteConfig: SiteConfig
}

export function ShareListing({ title, brandName, listing, siteConfig }: ShareListingProps) {
  const [copied, setCopied] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState('')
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

  async function downloadPdf() {
    setDownloadError('')
    setDownloading(true)
    try {
      await downloadListingPdf(listing, siteConfig)
      trackPdfDownload({ listingTitle: listing.title, listingSlug: listing.slug })
    } catch {
      setDownloadError('No se pudo generar la ficha PDF. Inténtalo de nuevo.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => void shareNative()} className="border border-ink px-4 py-2.5 text-sm text-ink">
          Compartir
        </button>
        <button type="button" onClick={() => void copyLink()} className="border border-line px-4 py-2.5 text-sm text-ink">
          {copied ? 'Enlace copiado' : 'Copiar enlace'}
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
        <button
          type="button"
          onClick={() => void downloadPdf()}
          disabled={downloading}
          className="border border-line px-4 py-2.5 text-sm text-ink disabled:opacity-50"
        >
          {downloading ? 'Preparando PDF…' : 'Descargar ficha PDF'}
        </button>
      </div>
      {downloadError ? <p className="mt-2 text-sm text-muted">{downloadError}</p> : null}
    </div>
  )
}
