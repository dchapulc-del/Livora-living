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

export function inquiryWhatsappMessage(options: {
  nombre: string
  correo: string
  whatsapp: string
  mudanza: string
  plazo: string
  mensaje?: string
  listingTitle?: string
  zone?: string
  brandName?: string
}): string {
  const brand = options.brandName?.trim() || defaultSiteConfig.brandName
  const interest = options.listingTitle?.trim()
    ? options.listingTitle.trim()
    : options.zone?.trim()
      ? `una visita en ${options.zone.trim()}`
      : 'una consulta general'
  const lines = [
    `Hola, soy ${options.nombre.trim()}. Envié una solicitud en ${brand} sobre ${interest}.`,
    `WhatsApp: ${options.whatsapp.trim()}`,
    `Correo: ${options.correo.trim()}`,
    `Fecha estimada de mudanza: ${options.mudanza}`,
    `Plazo deseado: ${options.plazo} meses`,
  ]
  if (options.mensaje?.trim()) {
    lines.push(`Mensaje: ${options.mensaje.trim()}`)
  }
  return lines.join('\n')
}

export function leadWhatsappMessage(options: {
  nombre: string
  listingTitle?: string
  brandName?: string
}): string {
  const brand = options.brandName?.trim() || defaultSiteConfig.brandName
  const firstName = options.nombre.trim().split(/\s+/)[0] || options.nombre.trim()
  if (options.listingTitle?.trim() && options.listingTitle.trim() !== 'Consulta general') {
    return `Hola ${firstName}, te escribo de ${brand} sobre tu solicitud para ${options.listingTitle.trim()}.`
  }
  return `Hola ${firstName}, te escribo de ${brand} sobre tu solicitud de visita.`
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
