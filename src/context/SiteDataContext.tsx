import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { isPublicListing, listings as localListings, type Listing } from '../data/listings'
import { defaultSiteConfig, mergeSiteConfig, type SiteConfig } from '../data/site'
import { SiteDataContext } from './useSiteData'

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [listings, setListings] = useState<Listing[]>(() => localListings.filter(isPublicListing))
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(defaultSiteConfig)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function hydrate() {
      try {
        const response = await fetch('/api/public-data', { cache: 'no-store' })
        if (!response.ok) return
        const data = (await response.json()) as {
          listings?: Listing[]
          siteConfig?: Partial<SiteConfig>
        }
        if (cancelled) return
        if (Array.isArray(data.listings)) {
          setListings(data.listings.filter(isPublicListing))
        }
        if (data.siteConfig) {
          setSiteConfig(mergeSiteConfig(data.siteConfig))
        }
      } catch {
        // Keep the local catalog if the API is unavailable.
      } finally {
        if (!cancelled) setHydrated(true)
      }
    }

    void hydrate()
    return () => {
      cancelled = true
    }
  }, [])

  const value = useMemo(
    () => ({
      listings,
      siteConfig,
      hydrated,
    }),
    [hydrated, listings, siteConfig],
  )

  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>
}
