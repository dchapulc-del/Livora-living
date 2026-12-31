import { DocumentTitle } from '../components/DocumentTitle'
import { LocaleLink } from '../components/LocaleLink'
import { useSiteData } from '../context/useSiteData'
import { useLanguage } from '../i18n/useLanguage'

export function NotFoundPage() {
  const { siteConfig } = useSiteData()
  const { t } = useLanguage()
  return (
    <main className="mx-auto max-w-3xl px-5 pb-20 pt-32 text-center">
      <DocumentTitle title={`${t('notFoundTitle')} | ${siteConfig.brandName}`} />
      <p className="text-[11px] uppercase tracking-[0.18em] text-muted">{siteConfig.brandName}</p>
      <h1 className="mt-3 font-display text-4xl text-ink">{t('notFoundTitle')}</h1>
      <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted">{t('notFoundCopy')}</p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <LocaleLink to="/hogares" className="bg-ink px-5 py-3 text-sm text-paper">
          {t('viewHomes')}
        </LocaleLink>
        <LocaleLink to="/" className="border border-ink px-5 py-3 text-sm text-ink">
          {t('backHome')}
        </LocaleLink>
      </div>
    </main>
  )
}
