import { useEffect, useMemo, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { htmlLang, localeFromPath, storeLocale } from './locale'
import { t, type MessageKey } from './messages'
import { LanguageContext } from './useLanguage'

export function LanguageProvider({ children }: { children: ReactNode }) {
  const location = useLocation()
  const locale = localeFromPath(location.pathname)

  useEffect(() => {
    storeLocale(locale)
    document.documentElement.lang = htmlLang(locale)
  }, [locale])

  const value = useMemo(
    () => ({
      locale,
      t: (key: MessageKey) => t(locale, key),
    }),
    [locale],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
