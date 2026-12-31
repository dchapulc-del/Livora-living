import type { ColoniaItem, FaqItem, SiteConfig, Testimonial } from '../data/site'
import { colonias as defaultColonias, faqs as defaultFaqs } from '../data/content'
import type { Locale } from './locale'
import { t } from './messages'

const OLD_HERO_SUBTITLE = 'Un proceso de renta directo y transparente, con visita presencial antes de firmar.'
const OLD_FOOTER_TEXT =
  'Departamentos en Ciudad de México para estancias de un año. Un proceso de renta directo, con visitas presenciales y requisitos claros desde el inicio.'

const faqEnglish: Record<string, { question: string; answer: string }> = {
  '¿Qué es Livora Living?': {
    question: 'What is Livora Living?',
    answer:
      'Livora Living helps you rent apartments in Mexico City. There is no fee for the tenant, we reply on WhatsApp 24/7 in Spanish and English, and we go with you to every visit.',
  },
  '¿Se pide aval o póliza jurídica?': {
    question: 'Is a guarantor or legal policy required?',
    answer:
      'It depends on the apartment and the landlord: some ask for a guarantor and others for a legal policy. Livora Living tells you the requirement for each property from the start, so you know exactly what to prepare.',
  },
  '¿Cuál es la estancia mínima?': {
    question: 'What is the minimum stay?',
    answer:
      'The standard lease is 1 year. A shorter stay is possible only if the owner accepts it. In the form you can note the term you have in mind; 12 months is selected by default.',
  },
  '¿Puedo visitar el departamento antes de firmar?': {
    question: 'Can I visit the apartment before signing?',
    answer:
      'Yes. In-person visits are available before any signing. Book from the home page or with the Book a visit button, and confirm the time with the team. We go with you to the visit.',
  },
  '¿Cuáles son los requisitos de verificación para nacionales y extranjeros?': {
    question: 'What are the screening requirements for Mexican residents and foreigners?',
    answer:
      'For residents in Mexico we ask for a valid official ID, proof of income for the last 3 months, a credit check, and proof of employment. Depending on the apartment and the landlord, a guarantor or legal policy may also be required. If you are a foreigner or applying as a company, we put together an equivalent file: passport or immigration form, bank statements or an international employment letter, and company documents when needed. Livora Living tells you exactly what is missing.',
  },
  '¿Aceptan mascotas?': {
    question: 'Do you accept pets?',
    answer:
      'Several homes in the catalog are pet friendly. The deposit and conditions change by apartment, so confirm breed, size, and rules when you book the visit.',
  },
  '¿Qué incluyen los servicios y el mantenimiento?': {
    question: 'What do utilities and maintenance include?',
    answer:
      'It depends on the building. Each listing shows whether maintenance is included and how utilities are paid. We confirm the details when you book the visit.',
  },
  '¿Hay estacionamiento?': {
    question: 'Is there parking?',
    answer:
      'Parking is not included in the rent unless the listing says otherwise. Cost and availability are confirmed when you book the visit.',
  },
  '¿Se puede vivir con roomies?': {
    question: 'Can I live with roommates?',
    answer:
      'Yes, as long as everyone who will live in the apartment is named on the lease and passes screening. In 2-bedroom units it is a natural option; in lofts and 1-bedroom homes we review occupancy and building rules.',
  },
  '¿Cómo funcionan el depósito y los pagos?': {
    question: 'How do the deposit and payments work?',
    answer:
      'At signing you cover the first month of rent and a security deposit, usually equal to one month, unless the owner sets another condition. Later payments are monthly, in pesos. Livora Living does not charge memberships or online reservation percentages.',
  },
}

const coloniaEnglish: Record<string, { name: string; copy: string; cta: string }> = {
  polanco: {
    name: 'Polanco',
    copy: 'Tree-lined streets, museums, and a neighborhood pace that feels contained. A good fit if you want calm without leaving the west side.',
    cta: 'Ask about this area',
  },
  'condesa-roma': {
    name: 'Condesa & Roma',
    copy: 'Porfirian facades, sidewalk cafes, and a walkable rhythm. The cultural center for people who want to live the city on foot.',
    cta: 'Ask about this area',
  },
  'juarez-bucareli': {
    name: 'Juárez & Bucareli',
    copy: 'Minutes from Reforma, with newer buildings and the historic city around you. This is where our Bucareli 35 homes are.',
    cta: 'See homes in Bucareli',
  },
  'santa-fe-coyoacan': {
    name: 'Santa Fe & Coyoacán',
    copy: 'Two different rhythms: corporate and vertical on the west side, or neighborhood plazas and shade in the south. We help you place the next option.',
    cta: 'Ask about this area',
  },
}

const stepEnglish = [
  {
    title: 'We connect pre-screened tenants with landlords',
    copy: 'We check profile and interest so we only present real options.',
  },
  {
    title: 'We show the apartment',
    copy: 'We book an in-person visit so you can see the space and the neighborhood, and we go with you.',
  },
  {
    title: 'Lease signing',
    copy: 'We review requirements — guarantor or legal policy, depending on the property — and formalize the lease.',
  },
  {
    title: 'Apartment handover',
    copy: 'You get the keys and move in without the usual runaround.',
  },
]

export function publicHeroHeadline(site: SiteConfig, locale: Locale): string {
  if (locale === 'en') {
    return site.heroHeadlineEn?.trim() || site.heroHeadline
  }
  return site.heroHeadline
}

export function publicHeroSubtitle(site: SiteConfig, locale: Locale): string {
  if (locale === 'en') {
    return site.heroSubtitleEn?.trim() || t('en', 'heroSubtitle')
  }
  if (!site.heroSubtitle.trim() || site.heroSubtitle.trim() === OLD_HERO_SUBTITLE) {
    return t('es', 'heroSubtitle')
  }
  return site.heroSubtitle
}

export function publicFooterText(site: SiteConfig, locale: Locale): string {
  if (locale === 'en') return site.footerTextEn?.trim() || t('en', 'footerText')
  if (!site.footerText.trim() || site.footerText.trim() === OLD_FOOTER_TEXT) return t('es', 'footerText')
  return site.footerText
}

export function publicFooterNote(site: SiteConfig, locale: Locale): string {
  const note = site.footerNote.trim()
  const mentionsRetired = /toreo|los pinos/i.test(note)
  if (locale === 'en') return site.footerNoteEn?.trim() || t('en', 'footerNote')
  if (!note || mentionsRetired) return t('es', 'footerNote')
  return site.footerNote
}

export function localizeFaq(item: FaqItem, locale: Locale): FaqItem {
  if (locale === 'es') return item
  if (item.questionEn?.trim() && item.answerEn?.trim()) {
    return { ...item, question: item.questionEn, answer: item.answerEn }
  }
  const fallback = faqEnglish[item.question]
  if (fallback) return { ...item, ...fallback }
  return item
}

export function localizeColonia(item: ColoniaItem, locale: Locale): ColoniaItem {
  if (locale === 'es') return item
  const fallback = coloniaEnglish[item.id]
  return {
    ...item,
    name: item.nameEn?.trim() || fallback?.name || item.name,
    copy: item.copyEn?.trim() || fallback?.copy || item.copy,
    cta: item.ctaEn?.trim() || fallback?.cta || item.cta,
  }
}

export function localizeTestimonial(item: Testimonial, locale: Locale): Testimonial {
  if (locale === 'es') return item
  return {
    ...item,
    name: item.nameEn?.trim() || item.name,
    profile: item.profileEn?.trim() || item.profile,
    comment: item.commentEn?.trim() || item.comment,
  }
}

export function localizedSteps(locale: Locale) {
  if (locale === 'es') {
    return [
      {
        number: '01',
        title: 'Conectamos inquilinos precalificados con arrendadores',
        copy: 'Validamos perfil e interés para presentar opciones reales.',
      },
      {
        number: '02',
        title: 'Mostramos el departamento',
        copy: 'Agendamos visita presencial y te acompañamos a conocer el espacio y la colonia.',
      },
      {
        number: '03',
        title: 'Firma de contrato',
        copy: 'Revisamos requisitos —aval o póliza jurídica según la propiedad— y formalizamos el contrato.',
      },
      {
        number: '04',
        title: 'Entrega del departamento',
        copy: 'Recibes tus llaves y te mudas sin complicaciones.',
      },
    ]
  }
  return stepEnglish.map((step, index) => ({
    number: `0${index + 1}`,
    ...step,
  }))
}

export function isRetiredColonia(item: ColoniaItem): boolean {
  const haystack = `${item.id} ${item.name} ${item.copy} ${item.href}`.toLowerCase()
  return haystack.includes('toreo') || haystack.includes('los pinos') || haystack.includes('los-pinos')
}

export { defaultColonias, defaultFaqs }
