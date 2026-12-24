import { useSiteData } from '../context/useSiteData'

type BrandLogoProps = {
  className?: string
  imageClassName?: string
}

export function BrandLogo({ className = '', imageClassName = 'h-8 w-auto max-w-[180px] object-contain' }: BrandLogoProps) {
  const { siteConfig } = useSiteData()
  if (siteConfig.logoUrl) {
    return <img src={siteConfig.logoUrl} alt={siteConfig.brandName} className={imageClassName} />
  }
  return <span className={className}>{siteConfig.brandName}</span>
}
