import { useMemo, useState, type FormEvent } from 'react'
import { ContactActions } from './ContactActions'

type InquiryFormProps = {
  listingTitle?: string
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
}

const initialState: FormState = {
  nombre: '',
  correo: '',
  whatsapp: '',
  mudanza: '',
  plazo: '12',
  mensaje: '',
}

export function InquiryForm({ listingTitle, defaultZone, showContact = true }: InquiryFormProps) {
  const [form, setForm] = useState<FormState>(initialState)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  const intro = useMemo(() => {
    if (listingTitle) return `Cuéntanos sobre ${listingTitle}.`
    if (defaultZone) return `Cuéntanos qué buscas en ${defaultZone}.`
    return 'Déjanos tus datos y te contactamos para agendar la visita.'
  }, [defaultZone, listingTitle])

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form.nombre.trim() || !form.correo.trim() || !form.whatsapp.trim() || !form.mudanza) {
      setError('Completa nombre, correo, WhatsApp y fecha estimada de mudanza.')
      return
    }
    setError('')
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="border border-line bg-white px-6 py-10">
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Solicitud recibida</p>
        <h3 className="mt-3 font-display text-3xl text-ink">Gracias, {form.nombre.split(' ')[0]}.</h3>
        <p className="mt-4 max-w-md text-sm leading-7 text-muted">
          Recibimos tu solicitud{listingTitle ? ` para ${listingTitle}` : ''}. Te escribiremos por
          WhatsApp o correo para confirmar la visita y los siguientes pasos. El plazo indicado es de{' '}
          {form.plazo} meses.
        </p>
        <button
          type="button"
          className="mt-8 border border-ink px-4 py-2 text-sm text-ink"
          onClick={() => {
            setSubmitted(false)
            setForm(initialState)
          }}
        >
          Enviar otra solicitud
        </button>
        {showContact ? (
          <div className="mt-8 border-t border-line pt-6">
            <ContactActions listingTitle={listingTitle} zone={defaultZone} />
          </div>
        ) : null}
      </div>
    )
  }

  return (
    <form className="border border-line bg-white px-6 py-8" onSubmit={handleSubmit}>
      <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Agendar visita</p>
      <h3 className="mt-3 font-display text-3xl text-ink">Solicitar información</h3>
      <p className="mt-3 text-sm leading-6 text-muted">{intro}</p>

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
      </div>

      {error ? <p className="mt-4 text-sm text-ink">{error}</p> : null}

      <button type="submit" className="mt-6 w-full bg-ink px-5 py-3 text-sm text-paper">
        Agendar visita / Solicitar información
      </button>
      {showContact ? (
        <div className="mt-8 border-t border-line pt-6">
          <p className="mb-4 text-sm leading-6 text-muted">
            Si prefieres escribir o llamar ahora, usa el mismo número.
          </p>
          <ContactActions listingTitle={listingTitle} zone={defaultZone} />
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
