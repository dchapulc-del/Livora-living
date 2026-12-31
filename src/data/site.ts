import { colonias as defaultColonias, faqs as defaultFaqs, type ColoniaItem, type FaqItem, type Testimonial } from './content.js'
import { normalizeGa4MeasurementId, normalizeMetaPixelId } from '../lib/analyticsIds.js'
import { sanitizeEmailAddress, sanitizeInternalHref, sanitizeMediaUrl } from '../lib/safeUrl.js'

export type { ColoniaItem, FaqItem, Testimonial }

export type SiteConfig = {
  brandName: string
  phone: string
  whatsapp: string
  email: string
  heroHeadline: string
  heroSubtitle: string
  footerText: string
  footerNote: string
  heroHeadlineEn: string
  heroSubtitleEn: string
  footerTextEn: string
  footerNoteEn: string
  logoUrl: string
  accentColor: string
  darkColor: string
  heroImage: string
  ga4MeasurementId: string
  metaPixelId: string
  faqs: FaqItem[]
  colonias: ColoniaItem[]
  testimonials: Testimonial[]
  coloniasVisibilityVersion: number
  publicCopyVersion: number
}

export const DEFAULT_ACCENT_COLOR = '#111111'
export const DEFAULT_DARK_COLOR = '#f5f5f0'
export const DEFAULT_HERO_IMAGE = '/images/hero/cdmx.jpg'

export const defaultSiteConfig: SiteConfig = {
  brandName: 'Livora Living',
  phone: '+52 55 7227 2095',
  whatsapp: '+52 55 7227 2095',
  email: '',
  heroHeadline: 'Departamentos en Ciudad de México',
  heroSubtitle:
    'Te ayudamos a encontrar depa en Roma, Condesa, Juárez, Polanco y zonas parecidas. Sin costo para ti, por WhatsApp a cualquier hora y en español o inglés.',
  footerText:
    'Departamentos en Ciudad de México. Te ayudamos a rentar sin costo para ti, con visitas acompañadas y atención por WhatsApp en español e inglés.',
  footerNote: 'Roma · Condesa · Juárez · Polanco\nWhatsApp 24/7 · Español e inglés',
  heroHeadlineEn: 'Departamentos en Ciudad de México',
  heroSubtitleEn:
    'We help you find an apartment in Roma, Condesa, Juárez, Polanco, and similar areas. No fee for you, WhatsApp anytime, in Spanish or English.',
  footerTextEn:
    'Apartments in Mexico City. We help you rent at no cost to you, with accompanied visits and WhatsApp support in Spanish and English.',
  footerNoteEn: 'Roma · Condesa · Juárez · Polanco\nWhatsApp 24/7 · Spanish and English',
  logoUrl: '',
  accentColor: DEFAULT_ACCENT_COLOR,
  darkColor: DEFAULT_DARK_COLOR,
  heroImage: DEFAULT_HERO_IMAGE,
  ga4MeasurementId: '',
  metaPixelId: '',
  faqs: defaultFaqs,
  colonias: defaultColonias,
  testimonials: [],
  coloniasVisibilityVersion: 3,
  publicCopyVersion: 3,
}

const HEX_COLOR = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/

function asHexColor(value: string | undefined, fallback: string): string {
  const next = value?.trim() || ''
  return HEX_COLOR.test(next) ? next : fallback
}

function slugifyId(value: string, fallback: string): string {
  const slug = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
  return slug || fallback
}

function normalizeFaqs(input: unknown): FaqItem[] {
  if (!Array.isArray(input)) return defaultSiteConfig.faqs
  return input
    .map((item) => {
      const faq = (item ?? {}) as Partial<FaqItem>
      return {
        question: String(faq.question ?? '').trim(),
        answer: String(faq.answer ?? '').trim(),
        questionEn: String(faq.questionEn ?? '').trim() || undefined,
        answerEn: String(faq.answerEn ?? '').trim() || undefined,
      }
    })
    .filter((item) => item.question && item.answer)
}

function coloniaHref(item: Partial<ColoniaItem>): string {
  const href = sanitizeInternalHref(item.href, '')
  if (href) return href
  const name = String(item.name ?? '').trim()
  if (item.action === 'catalog') {
    return `/hogares?zona=${encodeURIComponent(name)}`
  }
  return `/agendar?colonia=${encodeURIComponent(name)}`
}

const EMPTY_INVENTORY_COLONIA_IDS = new Set(['polanco', 'condesa-roma', 'santa-fe-coyoacan'])
const RETIRED_COLONIA_IDS = new Set(['toreo', 'napoles-los-pinos'])
const COVERAGE_COLONIA_IDS = new Set(['polanco', 'condesa-roma'])
const OLD_HERO_SUBTITLE = 'Un proceso de renta directo y transparente, con visita presencial antes de firmar.'
const OLD_FOOTER_TEXT =
  'Departamentos en Ciudad de México para estancias de un año. Un proceso de renta directo, con visitas presenciales y requisitos claros desde el inicio.'

function seedColoniaEnabled(id: string): boolean {
  return defaultSiteConfig.colonias.find((colonia) => colonia.id === id)?.enabled ?? true
}

function normalizeColonias(input: unknown): ColoniaItem[] {
  if (!Array.isArray(input)) return defaultSiteConfig.colonias
  const normalized = input
    .map((item, index) => {
      const colonia = (item ?? {}) as Partial<ColoniaItem>
      const name = String(colonia.name ?? '').trim()
      const action = colonia.action === 'catalog' ? 'catalog' : 'inquire'
      const id = String(colonia.id ?? '').trim() || slugifyId(name, `colonia-${index + 1}`)
      return {
        id,
        name,
        image: sanitizeMediaUrl(colonia.image) || '/images/placeholder.svg',
        copy: String(colonia.copy ?? '').trim(),
        action,
        href: coloniaHref({ ...colonia, name, action }),
        cta: String(colonia.cta ?? '').trim() || (action === 'catalog' ? 'Ver hogares' : 'Consultar esta zona'),
        enabled: typeof colonia.enabled === 'boolean' ? colonia.enabled : seedColoniaEnabled(id),
        nameEn: String(colonia.nameEn ?? '').trim() || undefined,
        copyEn: String(colonia.copyEn ?? '').trim() || undefined,
        ctaEn: String(colonia.ctaEn ?? '').trim() || undefined,
      } satisfies ColoniaItem
    })
    .filter((item) => item.name)

  return normalized
}

function applyColoniasVisibilityMigration(
  colonias: ColoniaItem[],
  version: number | undefined,
): ColoniaItem[] {
  let next = colonias
  if ((version ?? 1) < 2) {
    next = next.map((colonia) =>
      EMPTY_INVENTORY_COLONIA_IDS.has(colonia.id) ? { ...colonia, enabled: false } : colonia,
    )
  }
  if ((version ?? 1) < 3) {
    next = next.map((colonia) => {
      if (RETIRED_COLONIA_IDS.has(colonia.id) || /toreo|los pinos/i.test(`${colonia.name} ${colonia.copy}`)) {
        return { ...colonia, enabled: false }
      }
      if (COVERAGE_COLONIA_IDS.has(colonia.id)) {
        return { ...colonia, enabled: true }
      }
      return colonia
    })
  }
  return next
}

function mentionsRetiredInventory(value: string): boolean {
  return /toreo|los pinos/i.test(value)
}

const OLD_FAQ_ANSWERS = new Set([
  'Livora Living reúne departamentos en Ciudad de México para estancias de un año. Te acompañamos desde la visita hasta la firma, con un proceso de renta directo y transparente.',
  'Sí. Las visitas presenciales están disponibles antes de cualquier firma. Agenda el recorrido desde la ficha del hogar o con el botón Agendar visita, y confirma horario con el equipo.',
])

function migrateFaqs(faqs: FaqItem[], version: number | undefined): FaqItem[] {
  if ((version ?? 1) >= 3) return faqs
  return faqs.map((faq) => {
    const replacement = defaultSiteConfig.faqs.find((item) => item.question === faq.question)
    if (!replacement) return faq
    if (mentionsRetiredInventory(`${faq.question} ${faq.answer}`) || OLD_FAQ_ANSWERS.has(faq.answer)) {
      return replacement
    }
    return faq
  })
}

function migratePublicCopy(config: SiteConfig, version: number | undefined): SiteConfig {
  if ((version ?? 1) >= 3) return config
  return {
    ...config,
    heroSubtitle:
      !config.heroSubtitle.trim() || config.heroSubtitle.trim() === OLD_HERO_SUBTITLE
        ? defaultSiteConfig.heroSubtitle
        : config.heroSubtitle,
    footerText:
      !config.footerText.trim() || config.footerText.trim() === OLD_FOOTER_TEXT
        ? defaultSiteConfig.footerText
        : config.footerText,
    footerNote: mentionsRetiredInventory(config.footerNote) ? defaultSiteConfig.footerNote : config.footerNote,
    faqs: migrateFaqs(config.faqs, version),
  }
}

function normalizeTestimonials(input: unknown): Testimonial[] {
  if (!Array.isArray(input)) return []
  return input
    .map((item) => {
      const testimonial = (item ?? {}) as Partial<Testimonial>
      return {
        name: String(testimonial.name ?? '').trim(),
        profile: String(testimonial.profile ?? '').trim(),
        comment: String(testimonial.comment ?? '').trim(),
        nameEn: String(testimonial.nameEn ?? '').trim() || undefined,
        profileEn: String(testimonial.profileEn ?? '').trim() || undefined,
        commentEn: String(testimonial.commentEn ?? '').trim() || undefined,
      }
    })
    .filter((item) => item.name && item.comment)
}

export function mergeSiteConfig(input?: Partial<SiteConfig> | null): SiteConfig {
  const merged: SiteConfig = {
    ...defaultSiteConfig,
    ...(input ?? {}),
    brandName: input && 'brandName' in input ? input.brandName?.trim() || defaultSiteConfig.brandName : defaultSiteConfig.brandName,
    phone: input && 'phone' in input ? (input.phone?.trim() ?? '') : defaultSiteConfig.phone,
    whatsapp: input && 'whatsapp' in input ? (input.whatsapp?.trim() ?? '') : defaultSiteConfig.whatsapp,
    email: input && 'email' in input ? sanitizeEmailAddress(input.email) : defaultSiteConfig.email,
    heroHeadline: input?.heroHeadline?.trim() || defaultSiteConfig.heroHeadline,
    heroSubtitle: input?.heroSubtitle?.trim() || defaultSiteConfig.heroSubtitle,
    footerText: input?.footerText?.trim() || defaultSiteConfig.footerText,
    footerNote: input?.footerNote?.trim() || defaultSiteConfig.footerNote,
    heroHeadlineEn: input?.heroHeadlineEn?.trim() || defaultSiteConfig.heroHeadlineEn,
    heroSubtitleEn: input?.heroSubtitleEn?.trim() || defaultSiteConfig.heroSubtitleEn,
    footerTextEn: input?.footerTextEn?.trim() || defaultSiteConfig.footerTextEn,
    footerNoteEn: input?.footerNoteEn?.trim() || defaultSiteConfig.footerNoteEn,
    logoUrl: input && 'logoUrl' in input ? sanitizeMediaUrl(input.logoUrl) : defaultSiteConfig.logoUrl,
    accentColor: asHexColor(input?.accentColor, defaultSiteConfig.accentColor),
    darkColor: asHexColor(input?.darkColor, defaultSiteConfig.darkColor),
    heroImage: sanitizeMediaUrl(input?.heroImage) || defaultSiteConfig.heroImage,
    ga4MeasurementId: normalizeGa4MeasurementId(input?.ga4MeasurementId ?? defaultSiteConfig.ga4MeasurementId),
    metaPixelId: normalizeMetaPixelId(input?.metaPixelId ?? defaultSiteConfig.metaPixelId),
    faqs: input && 'faqs' in input ? normalizeFaqs(input.faqs) : defaultSiteConfig.faqs,
    colonias: applyColoniasVisibilityMigration(
      input && 'colonias' in input ? normalizeColonias(input.colonias) : defaultSiteConfig.colonias,
      input?.coloniasVisibilityVersion,
    ),
    testimonials:
      input && 'testimonials' in input ? normalizeTestimonials(input.testimonials) : defaultSiteConfig.testimonials,
    coloniasVisibilityVersion: 3,
    publicCopyVersion: 3,
  }

  return migratePublicCopy(merged, input?.publicCopyVersion)
}

export function isDarkColor(value: string): boolean {
  const hex = value.replace('#', '')
  const full = hex.length === 3 ? hex.split('').map((char) => char + char).join('') : hex
  if (full.length !== 6) return false
  const r = Number.parseInt(full.slice(0, 2), 16)
  const g = Number.parseInt(full.slice(2, 4), 16)
  const b = Number.parseInt(full.slice(4, 6), 16)
  return (r * 299 + g * 587 + b * 114) / 1000 < 150
}
