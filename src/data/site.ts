export type SiteConfig = {
  brandName: string
  phone: string
  whatsapp: string
  email: string
  heroHeadline: string
  heroSubtitle: string
  footerText: string
  footerNote: string
}

export const defaultSiteConfig: SiteConfig = {
  brandName: 'Livora Living',
  phone: '+52 55 7227 2095',
  whatsapp: '+52 55 7227 2095',
  email: '',
  heroHeadline: 'Departamentos en Ciudad de México',
  heroSubtitle: 'Un proceso de renta directo y transparente, con visita presencial antes de firmar.',
  footerText:
    'Departamentos en Ciudad de México para estancias de un año. Un proceso de renta directo, con visitas presenciales y requisitos claros desde el inicio.',
  footerNote: 'Toreo · Bucareli · Los Pinos\nAtención para estancias de 12 meses.',
}

export function mergeSiteConfig(input?: Partial<SiteConfig> | null): SiteConfig {
  return {
    ...defaultSiteConfig,
    ...(input ?? {}),
    brandName: input?.brandName?.trim() || defaultSiteConfig.brandName,
    phone: input?.phone?.trim() || defaultSiteConfig.phone,
    whatsapp: input?.whatsapp?.trim() || defaultSiteConfig.whatsapp,
    email: input?.email?.trim() ?? defaultSiteConfig.email,
    heroHeadline: input?.heroHeadline?.trim() || defaultSiteConfig.heroHeadline,
    heroSubtitle: input?.heroSubtitle?.trim() || defaultSiteConfig.heroSubtitle,
    footerText: input?.footerText?.trim() || defaultSiteConfig.footerText,
    footerNote: input?.footerNote?.trim() || defaultSiteConfig.footerNote,
  }
}
