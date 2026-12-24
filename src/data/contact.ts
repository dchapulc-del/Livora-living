export const CONTACT_PHONE_DISPLAY = '55 7227 2095'
export const CONTACT_PHONE_INTERNATIONAL = '+52 55 7227 2095'
export const CONTACT_TEL_HREF = 'tel:+525572272095'
export const CONTACT_WHATSAPP_NUMBER = '525572272095'

export function whatsappHref(message: string): string {
  return `https://wa.me/${CONTACT_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

export function defaultWhatsappMessage(options?: {
  listingTitle?: string
  zone?: string
}): string {
  if (options?.listingTitle) {
    return `Hola, me interesa ${options.listingTitle}. ¿Podemos agendar una visita?`
  }
  if (options?.zone) {
    return `Hola, me gustaría agendar una visita en ${options.zone}.`
  }
  return 'Hola, me gustaría agendar una visita con Livora Living.'
}
