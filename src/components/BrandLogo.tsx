import { useSiteData } from '../context/useSiteData'
import { sanitizeMediaUrl } from '../lib/safeUrl'

type BrandLogoProps = {
  className?: string
  imageClassName?: string
}

export function BrandLogo({ className = '', imageClassName = 'h-8 w-auto max-w-[180px] object-contain' }: BrandLogoProps) {
  const { siteConfig } = useSiteData()
  const logoUrl = sanitizeMediaUrl(siteConfig.logoUrl)
  if (logoUrl) {
    return <img src={logoUrl} alt={siteConfig.brandName} className={imageClassName} />
  }
  return <span className={className}>{siteConfig.brandName}</span>
}
