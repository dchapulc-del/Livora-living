import { useState, type FormEvent } from 'react'
import type { SiteConfig } from '../data/site'

type SettingsPanelProps = {
  siteConfig: SiteConfig
  saving: boolean
  error: string
  saved: boolean
  onSave: (siteConfig: SiteConfig) => void
}

export function SettingsPanel({ siteConfig, saving, error, saved, onSave }: SettingsPanelProps) {
  const [form, setForm] = useState(siteConfig)

  function update<K extends keyof SiteConfig>(key: K, value: SiteConfig[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSave(form)
  }

  return (
    <main className="px-5 py-8 lg:px-10 lg:py-10">
      <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Sitio público</p>
      <h1 className="mt-3 font-display text-3xl md:text-4xl">Marca y Sitio</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">
        Estos datos se reflejan en el encabezado, el hero, los botones de contacto y el pie de página.
      </p>

      <form className="mt-8 max-w-3xl border border-line bg-white px-5 py-6 md:px-8 md:py-8" onSubmit={handleSubmit}>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Nombre de marca" value={form.brandName} onChange={(value) => update('brandName', value)} />
          <Field label="Correo" type="email" value={form.email} onChange={(value) => update('email', value)} />
          <Field label="Teléfono" value={form.phone} onChange={(value) => update('phone', value)} />
          <Field label="WhatsApp" value={form.whatsapp} onChange={(value) => update('whatsapp', value)} />
        </div>
        <Field
          className="mt-5"
          label="Título del hero"
          value={form.heroHeadline}
          onChange={(value) => update('heroHeadline', value)}
        />
        <label className="mt-5 block">
          <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">Subtítulo del hero</span>
          <textarea
            value={form.heroSubtitle}
            onChange={(event) => update('heroSubtitle', event.target.value)}
            className="min-h-24 w-full border border-line bg-paper px-3 py-3 text-sm outline-none focus:border-ink"
          />
        </label>
        <label className="mt-5 block">
          <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">Texto del pie de página</span>
          <textarea
            value={form.footerText}
            onChange={(event) => update('footerText', event.target.value)}
            className="min-h-24 w-full border border-line bg-paper px-3 py-3 text-sm outline-none focus:border-ink"
          />
        </label>
        <label className="mt-5 block">
          <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">Nota de ubicación</span>
          <textarea
            value={form.footerNote}
            onChange={(event) => update('footerNote', event.target.value)}
            className="min-h-20 w-full border border-line bg-paper px-3 py-3 text-sm outline-none focus:border-ink"
          />
        </label>

        {error ? <p className="mt-5 text-sm">{error}</p> : null}
        {saved ? <p className="mt-5 text-sm text-muted">Los cambios ya están publicados en el sitio.</p> : null}

        <button type="submit" disabled={saving} className="mt-6 bg-ink px-5 py-3 text-sm text-paper disabled:opacity-50">
          {saving ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </form>
    </main>
  )
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  className = '',
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
  className?: string
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full border border-line bg-paper px-3 py-3 text-sm outline-none focus:border-ink"
      />
    </label>
  )
}
