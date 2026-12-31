import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { VercelRequest } from '@vercel/node'
import { publicListings, readCatalog, type CatalogProperty } from './catalog.js'
import { defaultSiteConfig, type SiteConfig } from '../../src/data/site.js'
import { safeDecodeURIComponent, sanitizeMediaUrl } from '../../src/lib/safeUrl.js'

export type PageMeta = {
  status: number
  title: string
  description: string
  canonicalPath: string
  image: string
  siteName: string
  locale: 'es' | 'en'
  robots?: string
  jsonLd?: unknown
}

const HERO_IMAGE = '/images/hero/cdmx.jpg'

function heroImage(site: SiteConfig): string {
  return site.heroImage?.trim() || HERO_IMAGE
}

function headerValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? ''
  return value ?? ''
}

export function requestOrigin(req: VercelRequest): string {
  const forwardedProto = headerValue(req.headers['x-forwarded-proto']).split(',')[0]?.trim()
  const host =
    headerValue(req.headers['x-forwarded-host']).split(',')[0]?.trim() ||
    headerValue(req.headers.host).split(',')[0]?.trim() ||
    'localhost'
  const local = host.startsWith('localhost') || host.startsWith('127.0.0.1')
  const proto = local ? forwardedProto || 'http' : 'https'
  return `${proto}://${host}`
}

export function normalizePath(pathname: string): string {
  const clean = pathname.split('?')[0]?.split('#')[0] || '/'
  if (clean.length > 1 && clean.endsWith('/')) return clean.slice(0, -1)
  return clean || '/'
}

export function localeFromPath(pathname: string): 'es' | 'en' {
  const path = normalizePath(pathname)
  return path === '/en' || path.startsWith('/en/') ? 'en' : 'es'
}

export function stripLocalePath(pathname: string): string {
  const path = normalizePath(pathname)
  if (path === '/en') return '/'
  if (path.startsWith('/en/')) return path.slice(3) || '/'
  return path
}

function localizedPath(pathname: string, locale: 'es' | 'en'): string {
  const bare = stripLocalePath(pathname)
  if (locale === 'en') return bare === '/' ? '/en' : `/en${bare}`
  return bare
}

export function requestPath(req: VercelRequest): string {
  const queryPath = req.query.pathname
  if (typeof queryPath === 'string' && queryPath.trim()) {
    return normalizePath(queryPath.startsWith('/') ? queryPath : `/${queryPath}`)
  }
  if (Array.isArray(queryPath) && queryPath[0]) {
    return normalizePath(queryPath[0].startsWith('/') ? queryPath[0] : `/${queryPath[0]}`)
  }

  const raw = req.url ?? '/'
  try {
    const url = new URL(raw, 'http://localhost')
    const fromQuery = url.searchParams.get('pathname')
    if (fromQuery) return normalizePath(fromQuery.startsWith('/') ? fromQuery : `/${fromQuery}`)
    if (url.pathname !== '/api/page') return normalizePath(url.pathname)
  } catch {
    // Fall through to the raw path.
  }
  return '/'
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

export function absoluteUrl(origin: string, src: string): string {
  const safe = sanitizeMediaUrl(src)
  if (!safe) return `${origin}${HERO_IMAGE}`
  if (safe.startsWith('https://')) return safe
  return `${origin}${safe.startsWith('/') ? safe : `/${safe}`}`
}

function listingImage(listing: CatalogProperty | undefined, origin: string): string {
  const cover = listing?.images[0]?.src || HERO_IMAGE
  return absoluteUrl(origin, cover)
}

function listingJsonLd(listing: CatalogProperty, origin: string, image: string, locale: 'es' | 'en') {
  const url = `${origin}${localizedPath(`/hogares/${listing.slug}`, locale)}`
  const name = locale === 'en' ? listing.titleEn || listing.title : listing.title
  const description =
    locale === 'en'
      ? listing.summaryEn || listing.descriptionEn?.[0] || listing.summary || listing.description[0] || name
      : listing.summary || listing.description[0] || listing.title
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': ['Apartment', 'RealEstateListing'],
    name,
    description,
    url,
    image,
    address: {
      '@type': 'PostalAddress',
      streetAddress: listing.address,
      addressLocality: listing.neighborhood || 'Ciudad de México',
      addressRegion: 'CDMX',
      addressCountry: 'MX',
    },
    numberOfRooms: listing.bedrooms > 0 ? listing.bedrooms : 1,
    numberOfBathroomsTotal: listing.bathrooms,
    petsAllowed: listing.petFriendly,
    offers: {
      '@type': 'Offer',
      price: listing.price,
      priceCurrency: 'MXN',
      availability: 'https://schema.org/InStock',
      url,
    },
  }

  if (listing.areaM2 && listing.areaM2 > 0) {
    data.floorSize = {
      '@type': 'QuantitativeValue',
      value: listing.areaM2,
      unitCode: 'MTK',
    }
  }

  return data
}

export async function resolvePageMeta(pathname: string, origin: string): Promise<PageMeta> {
  const catalog = await readCatalog()
  const site: SiteConfig = catalog.siteConfig ?? defaultSiteConfig
  const listings = publicListings(catalog)
  const locale = localeFromPath(pathname)
  const path = stripLocalePath(pathname)
  const hero = absoluteUrl(origin, heroImage(site))
  const brand = site.brandName || defaultSiteConfig.brandName
  const english = locale === 'en'
  const headline = english ? site.heroHeadlineEn || site.heroHeadline : site.heroHeadline
  const subtitle = english ? site.heroSubtitleEn || site.heroSubtitle : site.heroSubtitle

  if (path === '/') {
    return {
      status: 200,
      title: `${brand} | ${headline}`,
      description: `${brand}: ${subtitle}`,
      canonicalPath: localizedPath('/', locale),
      image: hero,
      siteName: brand,
      locale,
    }
  }

  if (path === '/hogares') {
    return {
      status: 200,
      title: english ? `Homes for rent | ${brand}` : `Hogares en renta | ${brand}`,
      description: english
        ? `Catalog of apartments for rent in Mexico City with ${brand}. Accompanied visits, WhatsApp support, and a standard 12-month lease.`
        : `Catálogo de departamentos en renta en Ciudad de México con ${brand}. Visitas acompañadas y contrato estándar de 12 meses.`,
      canonicalPath: localizedPath('/hogares', locale),
      image: listingImage(listings[0], origin) || hero,
      siteName: brand,
      locale,
    }
  }

  if (path.startsWith('/hogares/')) {
    const slug = safeDecodeURIComponent(path.slice('/hogares/'.length))
    const listing = listings.find((item) => item.slug === slug)
    if (!listing) {
      return {
        status: 404,
        title: english ? `Home not found | ${brand}` : `Hogar no encontrado | ${brand}`,
        description: english
          ? `We could not find that apartment in the ${brand} catalog.`
          : `No encontramos ese departamento en el catálogo de ${brand}.`,
        canonicalPath: localizedPath(path, locale),
        image: hero,
        siteName: brand,
        locale,
        robots: 'noindex, nofollow',
      }
    }

    const image = listingImage(listing, origin)
    const title = english ? listing.titleEn || listing.title : listing.title
    const summary = english ? listing.summaryEn || listing.summary : listing.summary
    return {
      status: 200,
      title: `${title} | ${brand}`,
      description:
        summary ||
        (english
          ? `${title} in ${listing.neighborhoodEn || listing.neighborhood}, Mexico City.`
          : `${listing.title} en ${listing.neighborhood}, Ciudad de México.`),
      canonicalPath: localizedPath(`/hogares/${listing.slug}`, locale),
      image,
      siteName: brand,
      locale,
      jsonLd: listingJsonLd(listing, origin, image, locale),
    }
  }

  if (path === '/agendar') {
    return {
      status: 200,
      title: english ? `Book a visit | ${brand}` : `Agendar visita | ${brand}`,
      description: english
        ? `Book an in-person visit with ${brand}. We confirm the time on WhatsApp or email.`
        : `Agenda una visita presencial con ${brand}. Te confirmamos horario por WhatsApp o correo.`,
      canonicalPath: localizedPath('/agendar', locale),
      image: hero,
      siteName: brand,
      locale,
    }
  }

  if (path === '/aviso-de-privacidad') {
    return {
      status: 200,
      title: english ? `Privacy notice | ${brand}` : `Aviso de privacidad | ${brand}`,
      description: english
        ? `Privacy notice for ${brand} on the use of personal data to book visits and follow up on rentals.`
        : `Aviso de privacidad de ${brand} sobre el uso de datos personales para agendar visitas y dar seguimiento de renta.`,
      canonicalPath: localizedPath('/aviso-de-privacidad', locale),
      image: hero,
      siteName: brand,
      locale,
    }
  }

  if (path === '/terminos') {
    return {
      status: 200,
      title: english ? `Terms and conditions | ${brand}` : `Términos y condiciones | ${brand}`,
      description: english
        ? `Terms of use for the ${brand} site: availability, prices, promotions, and lease requirements.`
        : `Términos y condiciones de uso del sitio de ${brand}: disponibilidad, precios, promociones y requisitos de arrendamiento.`,
      canonicalPath: localizedPath('/terminos', locale),
      image: hero,
      siteName: brand,
      locale,
    }
  }

  if (path === '/admin' || path.startsWith('/admin/')) {
    return {
      status: 200,
      title: `Administración | ${brand}`,
      description: `Acceso privado de ${brand}.`,
      canonicalPath: '/admin',
      image: hero,
      siteName: brand,
      locale: 'es',
      robots: 'noindex, nofollow',
    }
  }

  return {
    status: 404,
    title: english ? `Page not found | ${brand}` : `Página no encontrada | ${brand}`,
    description: english ? `This page does not exist on ${brand}.` : `Esta página no existe en ${brand}.`,
    canonicalPath: localizedPath(path, locale),
    image: hero,
    siteName: brand,
    locale,
    robots: 'noindex, nofollow',
  }
}

export function injectMeta(html: string, meta: PageMeta, origin: string): string {
  const canonical = `${origin}${meta.canonicalPath === '/' ? '/' : meta.canonicalPath}`
  const barePath = stripLocalePath(meta.canonicalPath)
  const esUrl = `${origin}${barePath === '/' ? '/' : barePath}`
  const enUrl = `${origin}${barePath === '/' ? '/en' : `/en${barePath}`}`
  const tags = [
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
    `<link rel="alternate" hreflang="es-MX" href="${escapeHtml(esUrl)}" />`,
    `<link rel="alternate" hreflang="en" href="${escapeHtml(enUrl)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(esUrl)}" />`,
    `<meta property="og:locale" content="${meta.locale === 'en' ? 'en_US' : 'es_MX'}" />`,
    `<meta property="og:locale:alternate" content="${meta.locale === 'en' ? 'es_MX' : 'en_US'}" />`,
    meta.robots ? `<meta name="robots" content="${escapeHtml(meta.robots)}" />` : '',
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${escapeHtml(meta.siteName)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:image" content="${escapeHtml(meta.image)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(meta.image)}" />`,
    meta.jsonLd
      ? `<script type="application/ld+json">${JSON.stringify(meta.jsonLd).replaceAll('<', '\\u003c')}</script>`
      : '',
  ]
    .filter(Boolean)
    .join('\n    ')

  let next = html.replace(/<html\s+lang="[^"]*"/i, `<html lang="${meta.locale === 'en' ? 'en' : 'es-MX'}"`)
  next = next.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(meta.title)}</title>`)
  if (/<meta\s+name="description"[\s\S]*?>/i.test(next)) {
    next = next.replace(
      /<meta\s+name="description"[\s\S]*?>/i,
      `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    )
  } else {
    next = next.replace('</head>', `    <meta name="description" content="${escapeHtml(meta.description)}" />\n  </head>`)
  }

  return next.replace('</head>', `    ${tags}\n  </head>`)
}

export async function loadIndexHtml(origin: string): Promise<string> {
  const here = path.dirname(fileURLToPath(import.meta.url))
  const candidates = [
    path.join(process.cwd(), 'dist', 'index.html'),
    path.join(process.cwd(), 'index.html'),
    path.join(here, '../../dist/index.html'),
    path.join(here, '../dist/index.html'),
    path.join(here, '../../index.html'),
  ]

  for (const candidate of candidates) {
    try {
      const html = await readFile(candidate, 'utf8')
      if (html.includes('id="root"') || html.includes("id='root'")) return html
    } catch {
      // Try the next candidate.
    }
  }

  const response = await fetch(`${origin}/index.html`, { cache: 'no-store' })
  if (!response.ok) {
    throw new Error('No se encontró index.html para renderizar la página.')
  }
  return response.text()
}

export async function buildSitemapXml(origin: string): Promise<string> {
  const catalog = await readCatalog()
  const listings = publicListings(catalog)
  const paths = ['/', '/hogares', '/agendar', '/aviso-de-privacidad', '/terminos', ...listings.map((listing) => `/hogares/${listing.slug}`)]
  const urls = paths
    .flatMap((item) => {
      const esPath = item === '/' ? '/' : item
      const enPath = item === '/' ? '/en' : `/en${item}`
      const esUrl = `${origin}${esPath}`
      const enUrl = `${origin}${enPath}`
      return [esPath, enPath].map(
        (path) => `  <url>
    <loc>${escapeHtml(`${origin}${path}`)}</loc>
    <xhtml:link rel="alternate" hreflang="es-MX" href="${escapeHtml(esUrl)}" />
    <xhtml:link rel="alternate" hreflang="en" href="${escapeHtml(enUrl)}" />
    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeHtml(esUrl)}" />
  </url>`,
      )
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`
}

export function buildRobotsTxt(origin: string): string {
  return `User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin/
Disallow: /api/

Sitemap: ${origin}/sitemap.xml
`
}
