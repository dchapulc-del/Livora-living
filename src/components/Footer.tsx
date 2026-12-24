import { Link } from 'react-router-dom'
import {
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_INTERNATIONAL,
  CONTACT_TEL_HREF,
  defaultWhatsappMessage,
  whatsappHref,
} from '../data/contact'

export function Footer() {
  return (
    <footer className="border-t border-line bg-stone">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-3 lg:px-8">
        <div>
          <p className="font-display text-3xl text-ink">Livora Living</p>
          <p className="mt-4 max-w-xs text-sm leading-7 text-muted">
            Departamentos en Ciudad de México para estancias de un año. Un proceso de renta
            directo, con visitas presenciales y requisitos claros desde el inicio.
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Explorar</p>
          <div className="mt-4 flex flex-col gap-3 text-sm">
            <Link to="/hogares">Ver hogares</Link>
            <a href="/#colonias">Colonias</a>
            <a href="/#como-funciona">Cómo funciona</a>
            <a href="/#preguntas">Preguntas frecuentes</a>
            <Link to="/agendar">Agendar visita</Link>
          </div>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Ciudad de México</p>
          <p className="mt-4 text-sm leading-7 text-muted">
            Toreo · Bucareli · Los Pinos
            <br />
            Atención para estancias de 12 meses.
          </p>
          <p className="mt-6 text-[11px] uppercase tracking-[0.18em] text-muted">Contacto</p>
          <a href={CONTACT_TEL_HREF} className="mt-3 block text-sm text-ink">
            {CONTACT_PHONE_DISPLAY}
          </a>
          <p className="mt-1 text-sm text-muted">{CONTACT_PHONE_INTERNATIONAL}</p>
          <div className="mt-3 flex flex-col gap-2 text-sm">
            <a href={CONTACT_TEL_HREF}>Llamar</a>
            <a href={whatsappHref(defaultWhatsappMessage())} target="_blank" rel="noreferrer">
              WhatsApp
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-6xl px-5 py-5 text-xs text-muted lg:px-8">© 2026 Livora Living</p>
      </div>
    </footer>
  )
}
