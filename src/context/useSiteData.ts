import { createContext, useContext } from 'react'
import { isPublicListing, listings as localListings, type Listing } from '../data/listings'
import { defaultSiteConfig, type SiteConfig } from '../data/site'

export type SiteDataContextValue = {
  listings: Listing[]
  siteConfig: SiteConfig
  hydrated: boolean
}

export const SiteDataContext = createContext<SiteDataContextValue>({
  listings: localListings.filter(isPublicListing),
  siteConfig: defaultSiteConfig,
  hydrated: false,
})

export function useSiteData() {
  return useContext(SiteDataContext)
}
