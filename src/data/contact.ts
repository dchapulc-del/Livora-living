import { defaultSiteConfig, type SiteConfig } from './site'

export const CONTACT_PHONE_DISPLAY = '55 7227 2095'
export const CONTACT_PHONE_INTERNATIONAL = '+52 55 7227 2095'
export const CONTACT_TEL_HREF = 'tel:+525572272095'
export const CONTACT_WHATSAPP_NUMBER = '525572272095'

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '')
}

export function phoneDisplay(phone: string): string {
  const digits = digitsOnly(phone)
  const local = digits.startsWith('52') && digits.length >= 12 ? digits.slice(2) : digits
  if (local.length === 10) {
    return `${local.slice(0, 2)} ${local.slice(2, 6)} ${local.slice(6)}`
  }
  return phone
}

export function telHref(phone: string): string {
  const digits = digitsOnly(phone)
  if (!digits) return CONTACT_TEL_HREF
  const international = digits.startsWith('52') ? digits : `52${digits}`
  return `tel:+${international}`
}

export function whatsappNumber(whatsapp: string): string {
  const digits = digitsOnly(whatsapp)
  if (!digits) return CONTACT_WHATSAPP_NUMBER
  return digits.startsWith('52') ? digits : `52${digits}`
}

export function whatsappHref(message: string, whatsapp = defaultSiteConfig.whatsapp): string {
  return `https://wa.me/${whatsappNumber(whatsapp)}?text=${encodeURIComponent(message)}`
}

export function defaultWhatsappMessage(options?: {
  listingTitle?: string
  zone?: string
  brandName?: string
}): string {
  const brand = options?.brandName?.trim() || defaultSiteConfig.brandName
  if (options?.listingTitle) {
    return `Hola, me interesa ${options.listingTitle}. ¿Podemos agendar una visita?`
  }
  if (options?.zone) {
    return `Hola, me gustaría agendar una visita en ${options.zone}.`
  }
  return `Hola, me gustaría agendar una visita con ${brand}.`
}

export function contactFromConfig(config: SiteConfig) {
  return {
    phoneDisplay: phoneDisplay(config.phone),
    phoneInternational: config.phone,
    telHref: telHref(config.phone),
    whatsapp: config.whatsapp,
    email: config.email,
    brandName: config.brandName,
  }
}
