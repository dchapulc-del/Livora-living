import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { htmlLang, localeFromPath, stripLocalePrefix } from '../i18n/locale'

export function DocumentTitle({ title }: { title: string }) {
  const location = useLocation()

  useEffect(() => {
    document.title = title
    const locale = localeFromPath(location.pathname)
    document.documentElement.lang = htmlLang(locale)

    const bare = stripLocalePrefix(location.pathname)
    const origin = window.location.origin
    const esUrl = `${origin}${bare === '/' ? '/' : bare}`
    const enUrl = `${origin}${bare === '/' ? '/en' : `/en${bare}`}`
    upsertLink('canonical', `${origin}${location.pathname === '/' ? '/' : location.pathname}`)
    upsertAlternate('es-MX', esUrl)
    upsertAlternate('en', enUrl)
    upsertAlternate('x-default', esUrl)
  }, [location.pathname, title])

  return null
}

function upsertLink(rel: string, href: string) {
  let link = document.head.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null
  if (!link) {
    link = document.createElement('link')
    link.rel = rel
    document.head.appendChild(link)
  }
  link.href = href
}

function upsertAlternate(hreflang: string, href: string) {
  let link = document.head.querySelector(`link[rel="alternate"][hreflang="${hreflang}"]`) as HTMLLinkElement | null
  if (!link) {
    link = document.createElement('link')
    link.rel = 'alternate'
    link.hreflang = hreflang
    document.head.appendChild(link)
  }
  link.href = href
}
