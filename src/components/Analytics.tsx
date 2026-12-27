import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useSiteData } from '../context/useSiteData'
import { initAnalytics } from '../lib/analytics'
import { listingFromPath } from '../lib/analyticsEvents'
import { getListing } from '../data/listings'
import { trackNativePageview } from '../lib/nativeAnalytics'

export function Analytics() {
  const { listings, siteConfig } = useSiteData()
  const location = useLocation()
  const lastTrackedPath = useRef('')

  useEffect(() => {
    initAnalytics({
      ga4MeasurementId: siteConfig.ga4MeasurementId,
      metaPixelId: siteConfig.metaPixelId,
    })
  }, [siteConfig.ga4MeasurementId, siteConfig.metaPixelId])

  useEffect(() => {
    const pathKey = `${location.pathname}${location.search}`
    if (lastTrackedPath.current === pathKey) return
    lastTrackedPath.current = pathKey
    const fromPath = listingFromPath(location.pathname)
    const listing = fromPath.slug ? getListing(fromPath.slug, listings) : undefined
    trackNativePageview({
      listingSlug: listing?.slug || fromPath.slug,
      listingTitle: listing?.title || '',
    })
  }, [listings, location.pathname, location.search])

  return null
}
