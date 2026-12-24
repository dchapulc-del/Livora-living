import {
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_INTERNATIONAL,
  CONTACT_TEL_HREF,
  defaultWhatsappMessage,
  whatsappHref,
} from '../data/contact'

type ContactActionsProps = {
  listingTitle?: string
  zone?: string
  tone?: 'plain' | 'panel'
}

export function ContactActions({ listingTitle, zone, tone = 'plain' }: ContactActionsProps) {
  const message = defaultWhatsappMessage({ listingTitle, zone })

  return (
    <div className={tone === 'panel' ? 'border border-line bg-white px-6 py-6' : ''}>
      <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Contacto directo</p>
      <a href={CONTACT_TEL_HREF} className="mt-3 block font-display text-3xl text-ink">
        {CONTACT_PHONE_DISPLAY}
      </a>
      <p className="mt-1 text-sm text-muted">{CONTACT_PHONE_INTERNATIONAL}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <a
          href={whatsappHref(message)}
          target="_blank"
          rel="noreferrer"
          className="border border-ink px-4 py-2.5 text-sm text-ink transition hover:bg-ink hover:text-paper"
        >
          Escribir por WhatsApp
        </a>
        <a
          href={CONTACT_TEL_HREF}
          className="border border-line px-4 py-2.5 text-sm text-ink transition hover:border-ink"
        >
          Llamar
        </a>
      </div>
    </div>
  )
}
