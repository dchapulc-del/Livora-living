import { useSiteData } from '../context/useSiteData'
import { contactFromConfig, defaultWhatsappMessage, whatsappHref } from '../data/contact'
import { useLanguage } from '../i18n/useLanguage'
import { trackWhatsappClick } from '../lib/analytics'

type ContactActionsProps = {
  listingTitle?: string
  listingSlug?: string
  zone?: string
  tone?: 'plain' | 'panel'
}

export function ContactActions({ listingTitle, listingSlug, zone, tone = 'plain' }: ContactActionsProps) {
  const { siteConfig } = useSiteData()
  const { locale, t } = useLanguage()
  const contact = contactFromConfig(siteConfig)
  const message = defaultWhatsappMessage({
    listingTitle,
    zone,
    brandName: siteConfig.brandName,
    locale,
  })
  const whatsappLink = whatsappHref(message, siteConfig.whatsapp)

  return (
    <div className={tone === 'panel' ? 'border border-line bg-white px-6 py-6' : ''}>
      <p className="text-[11px] uppercase tracking-[0.18em] text-muted">{t('directContact')}</p>
      {contact.telHref ? (
        <a href={contact.telHref} className="mt-3 block font-display text-2xl text-ink">
          {contact.phoneDisplay}
        </a>
      ) : null}
      {contact.phoneInternational ? <p className="mt-1 text-sm text-muted">{contact.phoneInternational}</p> : null}
      {siteConfig.email ? <p className="mt-1 text-sm text-muted">{siteConfig.email}</p> : null}
      <div className="mt-5 flex flex-wrap gap-3">
        {whatsappLink ? (
          <a
            href={whatsappLink}
            target="_blank"
            rel="noreferrer"
            onClick={() => trackWhatsappClick({ listingTitle, listingSlug })}
            className="border border-ink px-4 py-2.5 text-sm text-ink transition hover:bg-ink hover:text-paper"
          >
            {t('writeWhatsapp')}
          </a>
        ) : null}
        {contact.telHref ? (
          <a
            href={contact.telHref}
            className="border border-line px-4 py-2.5 text-sm text-ink transition hover:border-ink"
          >
            {t('call')}
          </a>
        ) : null}
      </div>
    </div>
  )
}
