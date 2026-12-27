import { Link } from 'react-router-dom'
import { useSiteData } from '../context/useSiteData'
import {
  contactFromConfig,
  defaultWhatsappMessage,
  whatsappHref,
} from '../data/contact'
import { isDarkColor } from '../data/site'
import { trackWhatsappClick } from '../lib/analytics'
import { sanitizeEmailAddress } from '../lib/safeUrl'
import { BrandLogo } from './BrandLogo'

export function Footer() {
  const { siteConfig } = useSiteData()
  const contact = contactFromConfig(siteConfig)
  const email = sanitizeEmailAddress(siteConfig.email)
  const whatsappLink = whatsappHref(defaultWhatsappMessage({ brandName: siteConfig.brandName }), siteConfig.whatsapp)
  const footerLines = siteConfig.footerNote.split('\n')
  const darkFooter = isDarkColor(siteConfig.darkColor)
  const footerText = darkFooter ? 'text-paper' : 'text-ink'
  const footerMuted = darkFooter ? 'text-paper/70' : 'text-muted'

  return (
    <footer className="border-t border-line" style={{ background: siteConfig.darkColor }}>
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-3 lg:px-8">
        <div>
          <BrandLogo className={`font-display text-2xl ${footerText}`} imageClassName="h-9 w-auto max-w-[200px] object-contain" />
          <p className={`mt-4 max-w-xs text-sm leading-7 ${footerMuted}`}>{siteConfig.footerText}</p>
        </div>
        <div>
          <p className={`text-[11px] uppercase tracking-[0.18em] ${footerMuted}`}>Explorar</p>
          <div className={`mt-4 flex flex-col gap-3 text-sm ${footerText}`}>
            <Link to="/hogares">Ver hogares</Link>
            <a href="/#colonias">Colonias</a>
            <a href="/#como-funciona">Cómo funciona</a>
            <a href="/#preguntas">Preguntas frecuentes</a>
            <Link to="/agendar">Agendar visita</Link>
            <Link to="/aviso-de-privacidad">Aviso de privacidad</Link>
            <Link to="/terminos">Términos y condiciones</Link>
          </div>
        </div>
        <div>
          <p className={`text-[11px] uppercase tracking-[0.18em] ${footerMuted}`}>Ciudad de México</p>
          <p className={`mt-4 text-sm leading-7 ${footerMuted}`}>
            {footerLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
          <p className={`mt-6 text-[11px] uppercase tracking-[0.18em] ${footerMuted}`}>Contacto</p>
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
            {contact.telHref ? <a href={contact.telHref}>Llamar</a> : null}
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
            <Link to="/aviso-de-privacidad" className={darkFooter ? 'hover:text-paper' : 'hover:text-ink'}>
              Aviso de privacidad
            </Link>
            <Link to="/terminos" className={darkFooter ? 'hover:text-paper' : 'hover:text-ink'}>
              Términos y condiciones
            </Link>
            <Link to="/admin" className={darkFooter ? 'text-paper/70 hover:text-paper' : 'text-muted/80 hover:text-ink'}>
              Acceso propietario
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
