import { useCallback } from 'react'
import { localizePath } from './locale'
import { useLanguage } from './useLanguage'

export function useLocalePath() {
  const { locale } = useLanguage()
  return useCallback((path: string) => localizePath(path, locale), [locale])
}
