import { normalizeGa4MeasurementId, normalizeMetaPixelId } from './analyticsIds'
import { trackNativePdfDownload, trackNativeWhatsappClick } from './nativeAnalytics'

type AnalyticsWindow = Window & {
  dataLayer?: unknown[]
  gtag?: (...args: unknown[]) => void
  fbq?: ((...args: unknown[]) => void) & { queue?: unknown[] }
  _fbq?: unknown
}

function analyticsWindow(): AnalyticsWindow {
  return window as AnalyticsWindow
}

function loadScript(id: string, src: string): void {
  if (document.getElementById(id)) return
  const script = document.createElement('script')
  script.id = id
  script.async = true
  script.src = src
  document.head.appendChild(script)
}

export function initAnalytics(options: { ga4MeasurementId?: string; metaPixelId?: string }): void {
  const ga4 = normalizeGa4MeasurementId(options.ga4MeasurementId)
  const pixel = normalizeMetaPixelId(options.metaPixelId)
  const win = analyticsWindow()

  if (ga4) {
    win.dataLayer = win.dataLayer || []
    if (!win.gtag) {
      win.gtag = function gtag(...args: unknown[]) {
        win.dataLayer?.push(args)
      }
      win.gtag('js', new Date())
    }
    loadScript('livora-ga4', `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4)}`)
    win.gtag('config', ga4, { send_page_view: true })
  }

  if (pixel) {
    if (!win.fbq) {
      const fbq = function (...args: unknown[]) {
        fbq.queue = fbq.queue || []
        fbq.queue.push(args)
      } as NonNullable<AnalyticsWindow['fbq']>
      fbq.queue = []
      win.fbq = fbq
      win._fbq = fbq
    }
    loadScript('livora-meta-pixel', 'https://connect.facebook.net/en_US/fbevents.js')
    win.fbq?.('init', pixel)
    win.fbq?.('track', 'PageView')
  }
}

export function trackLead(details?: { listingTitle?: string; listingSlug?: string }): void {
  const win = analyticsWindow()
  win.gtag?.('event', 'generate_lead', {
    listing_title: details?.listingTitle || '',
    listing_slug: details?.listingSlug || '',
  })
  win.fbq?.('track', 'Lead')
}

export function trackWhatsappClick(details?: { listingTitle?: string; listingSlug?: string }): void {
  const win = analyticsWindow()
  win.gtag?.('event', 'whatsapp_click', {
    listing_title: details?.listingTitle || '',
    listing_slug: details?.listingSlug || '',
  })
  win.fbq?.('track', 'Contact')
  trackNativeWhatsappClick(details)
}

export function trackPdfDownload(details?: { listingTitle?: string; listingSlug?: string }): void {
  const win = analyticsWindow()
  win.gtag?.('event', 'pdf_download', {
    listing_title: details?.listingTitle || '',
    listing_slug: details?.listingSlug || '',
  })
  win.fbq?.('trackCustom', 'PdfDownload')
  trackNativePdfDownload(details)
}
