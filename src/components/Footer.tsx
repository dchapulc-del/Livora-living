import { useSiteData } from '../context/useSiteData'
import {
  contactFromConfig,
  defaultWhatsappMessage,
  whatsappHref,
} from '../data/contact'
import { isDarkColor } from '../data/site'
import { useLanguage } from '../i18n/useLanguage'
import { publicFooterNote, publicFooterText } from '../i18n/siteCopy'
import { useLocalePath } from '../i18n/useLocalePath'
import { trackWhatsappClick } from '../lib/analytics'
import { sanitizeEmailAddress } from '../lib/safeUrl'
import { BrandLogo } from './BrandLogo'
import { LocaleLink } from './LocaleLink'

export function Footer() {
  const { siteConfig } = useSiteData()
  const { locale, t } = useLanguage()
  const localePath = useLocalePath()
  const contact = contactFromConfig(siteConfig)
  const email = sanitizeEmailAddress(siteConfig.email)
  const whatsappLink = whatsappHref(
    defaultWhatsappMessage({ brandName: siteConfig.brandName, locale }),
    siteConfig.whatsapp,
  )
  const footerLines = publicFooterNote(siteConfig, locale).split('\n')
  const darkFooter = isDarkColor(siteConfig.darkColor)
  const footerText = darkFooter ? 'text-paper' : 'text-ink'
  const footerMuted = darkFooter ? 'text-paper/70' : 'text-muted'

  return (
    <footer className="border-t border-line" style={{ background: siteConfig.darkColor }}>
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-3 lg:px-8">
        <div>
          <BrandLogo className={`font-display text-2xl ${footerText}`} imageClassName="h-9 w-auto max-w-[200px] object-contain" />
          <p className={`mt-4 max-w-xs text-sm leading-7 ${footerMuted}`}>{publicFooterText(siteConfig, locale)}</p>
        </div>
        <div>
          <p className={`text-[11px] uppercase tracking-[0.18em] ${footerMuted}`}>{t('footerExplore')}</p>
          <div className={`mt-4 flex flex-col gap-3 text-sm ${footerText}`}>
            <LocaleLink to="/hogares">{t('viewHomes')}</LocaleLink>
            <a href={localePath('/#por-que-livora')}>{t('navWhy')}</a>
            <a href={localePath('/#colonias')}>{t('navColonias')}</a>
            <a href={localePath('/#como-funciona')}>{t('navHow')}</a>
            <a href={localePath('/#preguntas')}>{t('navFaq')}</a>
            <LocaleLink to="/agendar">{t('scheduleVisit')}</LocaleLink>
            <LocaleLink to="/aviso-de-privacidad">{t('privacyNotice')}</LocaleLink>
            <LocaleLink to="/terminos">{t('terms')}</LocaleLink>
          </div>
        </div>
        <div>
          <p className={`text-[11px] uppercase tracking-[0.18em] ${footerMuted}`}>{t('footerCity')}</p>
          <p className={`mt-4 text-sm leading-7 ${footerMuted}`}>
            {footerLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
          <p className={`mt-6 text-[11px] uppercase tracking-[0.18em] ${footerMuted}`}>{t('footerContact')}</p>
          {contact.telHref ? (
            <a href={contact.telHref} className={`mt-3 block text-sm ${footerText}`}>
              {contact.phoneDisplay}
            </a>
          ) : null}
          {contact.phoneInternational ? (
            <p className={`mt-1 text-sm ${footerMuted}`}>{contact.phoneInternational}</p>
          ) : null}
          {email ? (
            <a href={`mailto:${email}`} className={`mt-1 block text-sm ${footerMuted}`}>
              {email}
            </a>
          ) : null}
          <div className={`mt-3 flex flex-col gap-2 text-sm ${footerText}`}>
            {contact.telHref ? <a href={contact.telHref}>{t('call')}</a> : null}
            {whatsappLink ? (
              <a
                href={whatsappLink}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackWhatsappClick()}
              >
                WhatsApp
              </a>
            ) : null}
          </div>
        </div>
      </div>
      <div className="border-t border-line">
        <div className={`mx-auto flex max-w-6xl flex-col gap-2 px-5 py-5 text-xs ${footerMuted} sm:flex-row sm:items-center sm:justify-between lg:px-8`}>
          <p>© 2026 {siteConfig.brandName}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <LocaleLink to="/aviso-de-privacidad" className={darkFooter ? 'hover:text-paper' : 'hover:text-ink'}>
              {t('privacyNotice')}
            </LocaleLink>
            <LocaleLink to="/terminos" className={darkFooter ? 'hover:text-paper' : 'hover:text-ink'}>
              {t('terms')}
            </LocaleLink>
            <LocaleLink to="/admin" className={darkFooter ? 'text-paper/70 hover:text-paper' : 'text-muted/80 hover:text-ink'}>
              {t('ownerAccess')}
            </LocaleLink>
          </div>
        </div>
      </div>
    </footer>
  )
}
