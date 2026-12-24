import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useSiteData } from '../context/useSiteData'
import { initAnalytics } from '../lib/analytics'

export function Analytics() {
  const { siteConfig } = useSiteData()
  const location = useLocation()

  useEffect(() => {
    initAnalytics({
      ga4MeasurementId: siteConfig.ga4MeasurementId,
      metaPixelId: siteConfig.metaPixelId,
    })
  }, [location.pathname, siteConfig.ga4MeasurementId, siteConfig.metaPixelId])

  return null
}
