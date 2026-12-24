import { useEffect } from 'react'
import { useSiteData } from '../context/useSiteData'

export function BrandTheme() {
  const { siteConfig } = useSiteData()

  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--color-ink', siteConfig.accentColor)
    root.style.setProperty('--brand-accent', siteConfig.accentColor)
    root.style.setProperty('--brand-dark', siteConfig.darkColor)
    root.style.setProperty('--color-stone', siteConfig.darkColor)
  }, [siteConfig.accentColor, siteConfig.darkColor])

  return null
}
