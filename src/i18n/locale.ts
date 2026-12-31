export type Locale = 'es' | 'en'

export const LOCALES: Locale[] = ['es', 'en']
export const DEFAULT_LOCALE: Locale = 'es'
export const LOCALE_STORAGE_KEY = 'livora-locale'

export function isLocale(value: string | null | undefined): value is Locale {
  return value === 'es' || value === 'en'
}

export function localeFromPath(pathname: string): Locale {
  return pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'es'
}

export function stripLocalePrefix(pathname: string): string {
  if (pathname === '/en') return '/'
  if (pathname.startsWith('/en/')) {
    const rest = pathname.slice(3)
    return rest.startsWith('/') ? rest : `/${rest}`
  }
  return pathname || '/'
}

export function localizePath(path: string, locale: Locale): string {
  const hashIndex = path.indexOf('#')
  const hash = hashIndex >= 0 ? path.slice(hashIndex) : ''
  const withoutHash = hashIndex >= 0 ? path.slice(0, hashIndex) : path
  const queryIndex = withoutHash.indexOf('?')
  const query = queryIndex >= 0 ? withoutHash.slice(queryIndex) : ''
  const pathname = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash
  const bare = stripLocalePrefix(pathname || '/')

  if (bare === '/admin' || bare.startsWith('/admin/')) {
    return `${bare}${query}${hash}`
  }

  if (locale === 'en') {
    const prefixed = bare === '/' ? '/en' : `/en${bare}`
    return `${prefixed}${query}${hash}`
  }

  return `${bare}${query}${hash}`
}

export function switchLocalePath(pathname: string, search: string, hash: string, locale: Locale): string {
  return localizePath(`${stripLocalePrefix(pathname)}${search}${hash}`, locale)
}

export function readStoredLocale(): Locale | null {
  try {
    const value = window.localStorage.getItem(LOCALE_STORAGE_KEY)
    return isLocale(value) ? value : null
  } catch {
    return null
  }
}

export function storeLocale(locale: Locale) {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale)
  } catch {
    // Ignore private-mode storage failures.
  }
}

export function htmlLang(locale: Locale): string {
  return locale === 'en' ? 'en' : 'es-MX'
}
