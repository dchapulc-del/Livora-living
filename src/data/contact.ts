import { defaultSiteConfig, type SiteConfig } from './site'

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
  if (!digits) return ''
  const international = digits.startsWith('52') ? digits : `52${digits}`
  return `tel:+${international}`
}

export function whatsappNumber(whatsapp: string): string {
  const digits = digitsOnly(whatsapp)
  if (!digits) return ''
  return digits.startsWith('52') ? digits : `52${digits}`
}

export function whatsappHref(message: string, whatsapp = defaultSiteConfig.whatsapp): string {
  const number = whatsappNumber(whatsapp)
  if (!number) return ''
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}

export function defaultWhatsappMessage(options?: {
  listingTitle?: string
  zone?: string
  brandName?: string
  locale?: 'es' | 'en'
}): string {
  const brand = options?.brandName?.trim() || defaultSiteConfig.brandName
  const english = options?.locale === 'en'
  if (options?.listingTitle) {
    return english
      ? `Hi, I'm interested in ${options.listingTitle}. Can we book a visit?`
      : `Hola, me interesa ${options.listingTitle}. ¿Podemos agendar una visita?`
  }
  if (options?.zone) {
    return english
      ? `Hi, I would like to book a visit in ${options.zone}.`
      : `Hola, me gustaría agendar una visita en ${options.zone}.`
  }
  return english
    ? `Hi, I would like to book a visit with ${brand}.`
    : `Hola, me gustaría agendar una visita con ${brand}.`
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
  locale?: 'es' | 'en'
}): string {
  const brand = options.brandName?.trim() || defaultSiteConfig.brandName
  const english = options.locale === 'en'
  const interest = options.listingTitle?.trim()
    ? options.listingTitle.trim()
    : options.zone?.trim()
      ? english
        ? `a visit in ${options.zone.trim()}`
        : `una visita en ${options.zone.trim()}`
      : english
        ? 'a general inquiry'
        : 'una consulta general'
  const lines = english
    ? [
        `Hi, I'm ${options.nombre.trim()}. I sent a request on ${brand} about ${interest}.`,
        `WhatsApp: ${options.whatsapp.trim()}`,
        `Email: ${options.correo.trim()}`,
        `Estimated move-in date: ${options.mudanza}`,
        `Preferred stay: ${options.plazo} months`,
      ]
    : [
        `Hola, soy ${options.nombre.trim()}. Envié una solicitud en ${brand} sobre ${interest}.`,
        `WhatsApp: ${options.whatsapp.trim()}`,
        `Correo: ${options.correo.trim()}`,
        `Fecha estimada de mudanza: ${options.mudanza}`,
        `Plazo deseado: ${options.plazo} meses`,
      ]
  if (options.mensaje?.trim()) {
    lines.push(english ? `Message: ${options.mensaje.trim()}` : `Mensaje: ${options.mensaje.trim()}`)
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
