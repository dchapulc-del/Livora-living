import { useLocation, useNavigate } from 'react-router-dom'
import { useLanguage } from '../i18n/useLanguage'
import { storeLocale, switchLocalePath, type Locale } from '../i18n/locale'

type LanguageSwitcherProps = {
  overlay?: boolean
}

export function LanguageSwitcher({ overlay = false }: LanguageSwitcherProps) {
  const { locale, t } = useLanguage()
  const location = useLocation()
  const navigate = useNavigate()

  function choose(next: Locale) {
    storeLocale(next)
    navigate(switchLocalePath(location.pathname, location.search, location.hash, next))
  }

  const idle = overlay ? 'text-white/75 hover:text-white' : 'text-muted hover:text-ink'
  const active = overlay ? 'text-white' : 'text-ink'

  return (
    <div
      className={`inline-flex items-center gap-1 text-sm ${overlay ? 'text-white' : 'text-ink'}`}
      role="group"
      aria-label={t('language')}
    >
      <button
        type="button"
        className={locale === 'es' ? active : idle}
        aria-pressed={locale === 'es'}
        onClick={() => choose('es')}
      >
        {t('spanish')}
      </button>
      <span aria-hidden="true" className={overlay ? 'text-white/40' : 'text-line-strong'}>
        /
      </span>
      <button
        type="button"
        className={locale === 'en' ? active : idle}
        aria-pressed={locale === 'en'}
        onClick={() => choose('en')}
      >
        {t('english')}
      </button>
    </div>
  )
}
