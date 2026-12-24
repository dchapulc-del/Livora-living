import { Link } from 'react-router-dom'
import { useSiteData } from '../context/useSiteData'
import {
  contactFromConfig,
  defaultWhatsappMessage,
  whatsappHref,
} from '../data/contact'

export function Footer() {
  const { siteConfig } = useSiteData()
  const contact = contactFromConfig(siteConfig)
  const footerLines = siteConfig.footerNote.split('\n')

  return (
    <footer className="border-t border-line bg-stone">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-3 lg:px-8">
        <div>
          <p className="font-display text-2xl text-ink">{siteConfig.brandName}</p>
          <p className="mt-4 max-w-xs text-sm leading-7 text-muted">{siteConfig.footerText}</p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Explorar</p>
          <div className="mt-4 flex flex-col gap-3 text-sm">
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
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Ciudad de México</p>
          <p className="mt-4 text-sm leading-7 text-muted">
            {footerLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
          <p className="mt-6 text-[11px] uppercase tracking-[0.18em] text-muted">Contacto</p>
          <a href={contact.telHref} className="mt-3 block text-sm text-ink">
            {contact.phoneDisplay}
          </a>
          <p className="mt-1 text-sm text-muted">{contact.phoneInternational}</p>
          {siteConfig.email ? (
            <a href={`mailto:${siteConfig.email}`} className="mt-1 block text-sm text-muted">
              {siteConfig.email}
            </a>
          ) : null}
          <div className="mt-3 flex flex-col gap-2 text-sm">
            <a href={contact.telHref}>Llamar</a>
            <a
              href={whatsappHref(defaultWhatsappMessage({ brandName: siteConfig.brandName }), siteConfig.whatsapp)}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <p>© 2026 {siteConfig.brandName}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link to="/aviso-de-privacidad" className="hover:text-ink">
              Aviso de privacidad
            </Link>
            <Link to="/terminos" className="hover:text-ink">
              Términos y condiciones
            </Link>
            <Link to="/admin" className="text-muted/80 hover:text-ink">
              Acceso propietario
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
