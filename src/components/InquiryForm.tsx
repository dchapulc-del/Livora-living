import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useSiteData } from '../context/useSiteData'
import { inquiryWhatsappMessage, whatsappHref } from '../data/contact'
import { trackLead, trackWhatsappClick } from '../lib/analytics'
import { getLeadAttribution } from '../lib/leadAttribution'
import { ContactActions } from './ContactActions'

type InquiryFormProps = {
  listingTitle?: string
  listingSlug?: string
  defaultZone?: string
  showContact?: boolean
}

type FormState = {
  nombre: string
  correo: string
  whatsapp: string
  mudanza: string
  plazo: string
  mensaje: string
  aceptaPrivacidad: boolean
  website: string
}

const initialState: FormState = {
  nombre: '',
  correo: '',
  whatsapp: '',
  mudanza: '',
  plazo: '12',
  mensaje: '',
  aceptaPrivacidad: false,
  website: '',
}

export function InquiryForm({ listingTitle, listingSlug, defaultZone, showContact = true }: InquiryFormProps) {
  const { siteConfig } = useSiteData()
  const [form, setForm] = useState<FormState>(initialState)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [saveFailed, setSaveFailed] = useState(false)

  const intro = useMemo(() => {
    if (listingTitle) return `Cuéntanos sobre ${listingTitle}.`
    if (defaultZone) return `Cuéntanos qué buscas en ${defaultZone}.`
    return 'Déjanos tus datos y te contactamos para agendar la visita.'
  }, [defaultZone, listingTitle])

  const whatsappLink = useMemo(() => {
    const message = inquiryWhatsappMessage({
      ...form,
      listingTitle,
      zone: defaultZone,
      brandName: siteConfig.brandName,
    })
    return whatsappHref(message, siteConfig.whatsapp)
  }, [defaultZone, form, listingTitle, siteConfig.brandName, siteConfig.whatsapp])

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form.nombre.trim() || !form.correo.trim() || !form.whatsapp.trim() || !form.mudanza) {
      setError('Completa nombre, correo, WhatsApp y fecha estimada de mudanza.')
      setSaveFailed(false)
      return
    }
    if (!form.aceptaPrivacidad) {
      setError('Debes aceptar el Aviso de privacidad para enviar tu solicitud.')
      setSaveFailed(false)
      return
    }

    setSubmitting(true)
    setError('')
    setSaveFailed(false)

    try {
      const attribution = getLeadAttribution()
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: form.nombre.trim(),
          correo: form.correo.trim(),
          whatsapp: form.whatsapp.trim(),
          telefono: form.whatsapp.trim(),
          mudanza: form.mudanza,
          fechaMudanza: form.mudanza,
          plazo: form.plazo,
          mensaje: form.mensaje.trim(),
          listingSlug: listingSlug?.trim() || '',
          listingTitle: listingTitle?.trim() || '',
          sourcePath: `${window.location.pathname}${window.location.search}`,
          aceptaPrivacidad: form.aceptaPrivacidad,
          website: form.website,
          utmSource: attribution.utmSource,
          utmMedium: attribution.utmMedium,
          utmCampaign: attribution.utmCampaign,
          utmContent: attribution.utmContent,
          referrer: attribution.referrer,
          landingPath: attribution.landingPath,
          sourceLabel: attribution.sourceLabel,
        }),
      })

      const contentType = response.headers.get('content-type') ?? ''
      const data = contentType.includes('application/json')
        ? ((await response.json().catch(() => ({}))) as { error?: string })
        : {}

      if (!response.ok) {
        throw new Error(data.error || 'No pudimos guardar tu solicitud.')
      }

      trackLead({ listingTitle, listingSlug })
      setSubmitted(true)
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'No pudimos guardar tu solicitud.'
      setError(
        `${message} Puedes continuar por WhatsApp para que no se pierda tu interés.`,
      )
      setSaveFailed(true)
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="border border-line bg-white px-6 py-10">
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Solicitud recibida</p>
        <h3 className="mt-3 font-display text-2xl text-ink">Gracias, {form.nombre.split(' ')[0]}.</h3>
        <p className="mt-4 max-w-md text-sm leading-7 text-muted">
          Guardamos tu solicitud{listingTitle ? ` para ${listingTitle}` : ''}. Te escribiremos por
          WhatsApp o correo para confirmar la visita y los siguientes pasos. El plazo indicado es de{' '}
          {form.plazo} meses.
        </p>
        {whatsappLink ? (
          <a
            href={whatsappLink}
            target="_blank"
            rel="noreferrer"
            onClick={() => trackWhatsappClick({ listingTitle, listingSlug })}
            className="mt-8 inline-flex w-full items-center justify-center bg-ink px-5 py-3 text-sm text-paper sm:w-auto"
          >
            Continuar por WhatsApp
          </a>
        ) : null}
        <button
          type="button"
          className="mt-4 block border border-ink px-4 py-2 text-sm text-ink"
          onClick={() => {
            setSubmitted(false)
            setForm(initialState)
          }}
        >
          Enviar otra solicitud
        </button>
        {showContact ? (
          <div className="mt-8 border-t border-line pt-6">
            <ContactActions listingTitle={listingTitle} listingSlug={listingSlug} zone={defaultZone} />
          </div>
        ) : null}
      </div>
    )
  }

  return (
    <form
      className="relative border border-line bg-white px-6 py-8"
      noValidate
      onSubmit={(event) => void handleSubmit(event)}
    >
      <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Agendar visita</p>
      <h3 className="mt-3 font-display text-2xl text-ink">Solicitar información</h3>
      <p className="mt-3 text-sm leading-6 text-muted">{intro}</p>

      <div className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0" aria-hidden="true">
        <label>
          Sitio web
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={(event) => update('website', event.target.value)}
          />
        </label>
      </div>

      <div className="mt-8 grid gap-5">
        <Field label="Nombre" value={form.nombre} onChange={(value) => update('nombre', value)} />
        <Field
          label="Correo"
          type="email"
          value={form.correo}
          onChange={(value) => update('correo', value)}
        />
        <Field
          label="WhatsApp"
          type="tel"
          value={form.whatsapp}
          onChange={(value) => update('whatsapp', value)}
        />
        <Field
          label="Fecha estimada de mudanza"
          type="date"
          value={form.mudanza}
          onChange={(value) => update('mudanza', value)}
        />
        <label className="block">
          <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">
            Plazo deseado
          </span>
          <select
            className="w-full border border-line bg-paper px-3 py-3 text-sm text-ink outline-none focus:border-ink"
            value={form.plazo}
            onChange={(event) => update('plazo', event.target.value)}
          >
            <option value="12">12 meses</option>
            <option value="6">6 meses, sujeto al propietario</option>
            <option value="9">9 meses, sujeto al propietario</option>
            <option value="18">18 meses</option>
            <option value="24">24 meses</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">
            Mensaje opcional
          </span>
          <textarea
            className="min-h-28 w-full border border-line bg-paper px-3 py-3 text-sm text-ink outline-none focus:border-ink"
            value={form.mensaje}
            onChange={(event) => update('mensaje', event.target.value)}
          />
        </label>
        <label className="flex items-start gap-3 text-sm leading-6 text-muted">
          <input
            type="checkbox"
            className="mt-1"
            checked={form.aceptaPrivacidad}
            onChange={(event) => update('aceptaPrivacidad', event.target.checked)}
            aria-required="true"
          />
          <span>
            Acepto el{' '}
            <Link to="/aviso-de-privacidad" className="text-ink underline underline-offset-4">
              Aviso de privacidad
            </Link>
          </span>
        </label>
      </div>

      {error ? <p className="mt-4 text-sm leading-6 text-ink">{error}</p> : null}

      {saveFailed && whatsappLink ? (
        <a
          href={whatsappLink}
          target="_blank"
          rel="noreferrer"
          onClick={() => trackWhatsappClick({ listingTitle, listingSlug })}
          className="mt-4 inline-flex w-full items-center justify-center bg-ink px-5 py-3 text-sm text-paper"
        >
          Continuar por WhatsApp
        </a>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="mt-6 w-full bg-ink px-5 py-3 text-sm text-paper disabled:opacity-60"
      >
        {submitting ? 'Enviando solicitud…' : 'Agendar visita / Solicitar información'}
      </button>
      {showContact ? (
        <div className="mt-8 border-t border-line pt-6">
          <p className="mb-4 text-sm leading-6 text-muted">
            Si prefieres escribir o llamar ahora, usa el mismo número.
          </p>
          <ContactActions listingTitle={listingTitle} listingSlug={listingSlug} zone={defaultZone} />
        </div>
      ) : null}
    </form>
  )
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full border border-line bg-paper px-3 py-3 text-sm text-ink outline-none focus:border-ink"
      />
    </label>
  )
}
