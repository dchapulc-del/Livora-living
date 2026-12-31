import { createContext, useContext } from 'react'
import type { Locale } from './locale'
import { t, type MessageKey } from './messages'

export type LanguageContextValue = {
  locale: Locale
  t: (key: MessageKey) => string
}

export const LanguageContext = createContext<LanguageContextValue>({
  locale: 'es',
  t: (key) => t('es', key),
})

export function useLanguage() {
  return useContext(LanguageContext)
}
