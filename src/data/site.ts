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
  heroSubtitle: 'Un proceso de renta directo y transparente, con visita presencial antes de firmar.',
  footerText:
    'Departamentos en Ciudad de México para estancias de un año. Un proceso de renta directo, con visitas presenciales y requisitos claros desde el inicio.',
  footerNote: 'Toreo · Bucareli · Los Pinos\nAtención para estancias de 12 meses.',
  logoUrl: '',
  accentColor: DEFAULT_ACCENT_COLOR,
  darkColor: DEFAULT_DARK_COLOR,
  heroImage: DEFAULT_HERO_IMAGE,
  ga4MeasurementId: '',
  metaPixelId: '',
  faqs: defaultFaqs,
  colonias: defaultColonias,
  testimonials: [],
  coloniasVisibilityVersion: 2,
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
      } satisfies ColoniaItem
    })
    .filter((item) => item.name)

  return normalized
}

function applyColoniasVisibilityMigration(
  colonias: ColoniaItem[],
  version: number | undefined,
): ColoniaItem[] {
  if ((version ?? 1) >= 2) return colonias
  return colonias.map((colonia) =>
    EMPTY_INVENTORY_COLONIA_IDS.has(colonia.id) ? { ...colonia, enabled: false } : colonia,
  )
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
      }
    })
    .filter((item) => item.name && item.comment)
}

export function mergeSiteConfig(input?: Partial<SiteConfig> | null): SiteConfig {
  return {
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
    coloniasVisibilityVersion: 2,
  }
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
