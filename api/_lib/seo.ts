import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { VercelRequest } from '@vercel/node'
import { publicListings, readCatalog, type CatalogProperty } from './catalog.js'
import { defaultSiteConfig, type SiteConfig } from '../../src/data/site.js'

export type PageMeta = {
  status: number
  title: string
  description: string
  canonicalPath: string
  image: string
  siteName: string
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
    'livora-living.vercel.app'
  const local = host.startsWith('localhost') || host.startsWith('127.0.0.1')
  const proto = local ? forwardedProto || 'http' : 'https'
  return `${proto}://${host}`
}

export function normalizePath(pathname: string): string {
  const clean = pathname.split('?')[0]?.split('#')[0] || '/'
  if (clean.length > 1 && clean.endsWith('/')) return clean.slice(0, -1)
  return clean || '/'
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
  if (!src) return `${origin}${HERO_IMAGE}`
  if (src.startsWith('https://')) return src
  if (src.startsWith('http://')) return `https://${src.slice('http://'.length)}`
  if (src.startsWith('//')) return `https:${src}`
  return `${origin}${src.startsWith('/') ? src : `/${src}`}`
}

function listingImage(listing: CatalogProperty | undefined, origin: string): string {
  const cover = listing?.images[0]?.src || HERO_IMAGE
  return absoluteUrl(origin, cover)
}

function listingJsonLd(listing: CatalogProperty, origin: string, image: string) {
  const url = `${origin}/hogares/${listing.slug}`
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': ['Apartment', 'RealEstateListing'],
    name: listing.title,
    description: listing.summary || listing.description[0] || listing.title,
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
  const path = normalizePath(pathname)
  const hero = absoluteUrl(origin, heroImage(site))
  const brand = site.brandName || defaultSiteConfig.brandName

  if (path === '/') {
    return {
      status: 200,
      title: `${brand} | ${site.heroHeadline}`,
      description: `${brand}: ${site.heroSubtitle}`,
      canonicalPath: '/',
      image: hero,
      siteName: brand,
    }
  }

  if (path === '/hogares') {
    return {
      status: 200,
      title: `Hogares en renta | ${brand}`,
      description: `Catálogo de departamentos en renta en Ciudad de México con ${brand}. Visitas presenciales y contrato estándar de 12 meses.`,
      canonicalPath: '/hogares',
      image: listingImage(listings[0], origin) || hero,
      siteName: brand,
    }
  }

  if (path.startsWith('/hogares/')) {
    const slug = decodeURIComponent(path.slice('/hogares/'.length))
    const listing = listings.find((item) => item.slug === slug)
    if (!listing) {
      return {
        status: 404,
        title: `Hogar no encontrado | ${brand}`,
        description: `No encontramos ese departamento en el catálogo de ${brand}.`,
        canonicalPath: path,
        image: hero,
        siteName: brand,
        robots: 'noindex, nofollow',
      }
    }

    const image = listingImage(listing, origin)
    return {
      status: 200,
      title: `${listing.title} | ${brand}`,
      description: listing.summary || `${listing.title} en ${listing.neighborhood}, Ciudad de México.`,
      canonicalPath: `/hogares/${listing.slug}`,
      image,
      siteName: brand,
      jsonLd: listingJsonLd(listing, origin, image),
    }
  }

  if (path === '/agendar') {
    return {
      status: 200,
      title: `Agendar visita | ${brand}`,
      description: `Agenda una visita presencial con ${brand}. Te confirmamos horario por WhatsApp o correo.`,
      canonicalPath: '/agendar',
      image: hero,
      siteName: brand,
    }
  }

  if (path === '/aviso-de-privacidad') {
    return {
      status: 200,
      title: `Aviso de privacidad | ${brand}`,
      description: `Aviso de privacidad de ${brand} sobre el uso de datos personales para agendar visitas y dar seguimiento de renta.`,
      canonicalPath: '/aviso-de-privacidad',
      image: hero,
      siteName: brand,
    }
  }

  if (path === '/terminos') {
    return {
      status: 200,
      title: `Términos y condiciones | ${brand}`,
      description: `Términos y condiciones de uso del sitio de ${brand}: disponibilidad, precios, promociones y requisitos de arrendamiento.`,
      canonicalPath: '/terminos',
      image: hero,
      siteName: brand,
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
      robots: 'noindex, nofollow',
    }
  }

  return {
    status: 404,
    title: `Página no encontrada | ${brand}`,
    description: `Esta página no existe en ${brand}.`,
    canonicalPath: path,
    image: hero,
    siteName: brand,
    robots: 'noindex, nofollow',
  }
}

export function injectMeta(html: string, meta: PageMeta, origin: string): string {
  const canonical = `${origin}${meta.canonicalPath === '/' ? '/' : meta.canonicalPath}`
  const tags = [
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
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

  let next = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(meta.title)}</title>`)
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
    .map(
      (item) => `  <url>
    <loc>${escapeHtml(`${origin}${item === '/' ? '/' : item}`)}</loc>
  </url>`,
    )
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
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
