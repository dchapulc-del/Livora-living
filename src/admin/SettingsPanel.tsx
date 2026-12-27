import { useState, type FormEvent } from 'react'
import type { ColoniaItem, FaqItem, SiteConfig, Testimonial } from '../data/site'
import { SafeImage } from '../components/SafeImage'
import { ga4MeasurementIdError, metaPixelIdError } from '../lib/analyticsIds'
import { uploadImage } from './api'

type SettingsPanelProps = {
  siteConfig: SiteConfig
  saving: boolean
  error: string
  saved: boolean
  emailAlertsConfigured: boolean
  onSave: (siteConfig: SiteConfig) => void
}

export function SettingsPanel({
  siteConfig,
  saving,
  error,
  saved,
  emailAlertsConfigured,
  onSave,
}: SettingsPanelProps) {
  const [form, setForm] = useState(siteConfig)
  const [uploading, setUploading] = useState('')
  const [uploadNote, setUploadNote] = useState('')
  const [uploadError, setUploadError] = useState('')
  const [trackingError, setTrackingError] = useState('')

  function update<K extends keyof SiteConfig>(key: K, value: SiteConfig[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function handleUpload(file: File | undefined, kind: 'logo' | 'hero') {
    if (!file) return
    setUploadError('')
    setUploadNote('')
    setUploading(kind)
    try {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        throw new Error('Solo se aceptan imágenes JPG, PNG o WebP.')
      }
      const uploaded = await uploadImage(file, kind === 'logo' ? 'logo' : 'photo')
      if (kind === 'logo') update('logoUrl', uploaded.url)
      else update('heroImage', uploaded.url)
      setUploadNote(uploaded.savedLabel)
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'No se pudo subir la imagen.')
    } finally {
      setUploading('')
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const ga4Error = ga4MeasurementIdError(form.ga4MeasurementId)
    const pixelError = metaPixelIdError(form.metaPixelId)
    if (ga4Error || pixelError) {
      setTrackingError(ga4Error || pixelError)
      return
    }
    setTrackingError('')
    onSave(form)
  }

  return (
    <main className="px-5 py-8 lg:px-10 lg:py-10">
      <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Sitio público</p>
      <h1 className="mt-3 font-display text-3xl md:text-4xl">Marca y Sitio</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">
        Estos datos se reflejan en el encabezado, el hero, los botones de contacto y el pie de página.
      </p>
      <p className="mt-3 text-sm text-muted">
        Alertas por correo: {emailAlertsConfigured ? 'activas' : 'pendientes de configurar RESEND_API_KEY'}.
      </p>

      <form className="mt-8 max-w-3xl space-y-8" onSubmit={handleSubmit}>
        <section className="border border-line bg-white px-5 py-6 md:px-8 md:py-8">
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
          <Area className="mt-5" label="Subtítulo del hero" value={form.heroSubtitle} onChange={(value) => update('heroSubtitle', value)} />
          <Area className="mt-5" label="Texto del pie de página" value={form.footerText} onChange={(value) => update('footerText', value)} />
          <Area className="mt-5" label="Nota de ubicación" value={form.footerNote} onChange={(value) => update('footerNote', value)} />
        </section>

        <section className="border border-line bg-white px-5 py-6 md:px-8 md:py-8">
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Identidad visual</p>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <Field label="Color principal / acento" type="color" value={form.accentColor} onChange={(value) => update('accentColor', value)} />
            <Field label="Color oscuro / fondo secundario" type="color" value={form.darkColor} onChange={(value) => update('darkColor', value)} />
          </div>
          <Field className="mt-5" label="URL del logo" value={form.logoUrl} onChange={(value) => update('logoUrl', value)} />
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer border border-ink px-4 py-2.5 text-sm">
              {uploading === 'logo' ? 'Subiendo…' : 'Subir logo'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                disabled={Boolean(uploading)}
                onChange={(event) => {
                  void handleUpload(event.target.files?.[0], 'logo')
                  event.target.value = ''
                }}
              />
            </label>
            {form.logoUrl ? (
              <button type="button" className="text-sm text-muted underline underline-offset-4" onClick={() => update('logoUrl', '')}>
                Quitar logo y volver al texto
              </button>
            ) : null}
          </div>
          {form.logoUrl ? (
            <div className="mt-4 border border-line bg-paper px-4 py-4">
              <SafeImage src={form.logoUrl} alt="Logo de la marca" className="h-10 w-auto max-w-[200px] object-contain" />
            </div>
          ) : null}

          <Field className="mt-6" label="URL de la foto principal del hero" value={form.heroImage} onChange={(value) => update('heroImage', value)} />
          <label className="mt-4 inline-flex cursor-pointer border border-ink px-4 py-2.5 text-sm">
            {uploading === 'hero' ? 'Subiendo…' : 'Subir foto del hero'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              disabled={Boolean(uploading)}
              onChange={(event) => {
                void handleUpload(event.target.files?.[0], 'hero')
                event.target.value = ''
              }}
            />
          </label>
          {form.heroImage ? (
            <div className="mt-4 aspect-[16/7] overflow-hidden border border-line bg-stone">
              <SafeImage src={form.heroImage} alt="Foto principal del hero" className="h-full w-full object-cover" />
            </div>
          ) : null}
          {uploadNote ? <p className="mt-3 text-sm text-muted">{uploadNote}</p> : null}
          {uploadError ? <p className="mt-3 text-sm">{uploadError}</p> : null}
        </section>

        <section className="border border-line bg-white px-5 py-6 md:px-8 md:py-8">
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Preguntas frecuentes</p>
          <div className="mt-5 space-y-5">
            {form.faqs.map((faq, index) => (
              <div key={`faq-${index}`} className="border border-line bg-paper px-4 py-4">
                <Field
                  label="Pregunta"
                  value={faq.question}
                  onChange={(value) => updateFaq(form.faqs, index, { ...faq, question: value }, update)}
                />
                <Area
                  className="mt-4"
                  label="Respuesta"
                  value={faq.answer}
                  onChange={(value) => updateFaq(form.faqs, index, { ...faq, answer: value }, update)}
                />
                <button
                  type="button"
                  className="mt-3 text-sm text-muted underline underline-offset-4"
                  onClick={() => update('faqs', form.faqs.filter((_, current) => current !== index))}
                >
                  Eliminar pregunta
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="mt-4 border border-line px-4 py-2.5 text-sm"
            onClick={() => update('faqs', [...form.faqs, { question: '', answer: '' }])}
          >
            Agregar pregunta
          </button>
        </section>

        <section className="border border-line bg-white px-5 py-6 md:px-8 md:py-8">
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Colonias destacadas</p>
          <p className="mt-2 text-sm leading-6 text-muted">
            Las zonas sin inventario pueden quedar ocultas en el inicio. Actívalas de nuevo cuando haya
            departamentos disponibles.
          </p>
          <div className="mt-5 space-y-5">
            {form.colonias.map((colonia, index) => (
              <div key={colonia.id || `colonia-${index}`} className="border border-line bg-paper px-4 py-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Field
                    label="Nombre"
                    value={colonia.name}
                    onChange={(value) => updateColonia(form.colonias, index, { ...colonia, name: value }, update)}
                  />
                  <Field
                    label="Imagen o slug"
                    value={colonia.image}
                    onChange={(value) => updateColonia(form.colonias, index, { ...colonia, image: value }, update)}
                  />
                </div>
                <Area
                  className="mt-4"
                  label="Descripción"
                  value={colonia.copy}
                  onChange={(value) => updateColonia(form.colonias, index, { ...colonia, copy: value }, update)}
                />
                <label className="mt-4 flex items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={colonia.enabled}
                    onChange={(event) =>
                      updateColonia(form.colonias, index, { ...colonia, enabled: event.target.checked }, update)
                    }
                  />
                  Mostrar en el inicio
                </label>
              </div>
            ))}
          </div>
        </section>

        <section className="border border-line bg-white px-5 py-6 md:px-8 md:py-8">
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Testimonios</p>
          <p className="mt-2 text-sm leading-6 text-muted">
            Publica solo testimonios reales. Si no hay ninguno, la sección no aparece en el inicio.
          </p>
          <div className="mt-5 space-y-5">
            {form.testimonials.map((item, index) => (
              <div key={`testimonial-${index}`} className="border border-line bg-paper px-4 py-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Field
                    label="Nombre"
                    value={item.name}
                    onChange={(value) => updateTestimonial(form.testimonials, index, { ...item, name: value }, update)}
                  />
                  <Field
                    label="Perfil o colonia"
                    value={item.profile}
                    onChange={(value) => updateTestimonial(form.testimonials, index, { ...item, profile: value }, update)}
                  />
                </div>
                <Area
                  className="mt-4"
                  label="Comentario"
                  value={item.comment}
                  onChange={(value) => updateTestimonial(form.testimonials, index, { ...item, comment: value }, update)}
                />
                <button
                  type="button"
                  className="mt-3 text-sm text-muted underline underline-offset-4"
                  onClick={() => update('testimonials', form.testimonials.filter((_, current) => current !== index))}
                >
                  Eliminar testimonio
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="mt-4 border border-line px-4 py-2.5 text-sm"
            onClick={() => update('testimonials', [...form.testimonials, { name: '', profile: '', comment: '' }])}
          >
            Agregar testimonio
          </button>
        </section>

        <section className="border border-line bg-white px-5 py-6 md:px-8 md:py-8">
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Analítica</p>
          <p className="mt-2 text-sm leading-6 text-muted">
            El sitio ya registra visitas, clics a WhatsApp y descargas de ficha en este panel. Si
            quieres, puedes sumar Google Analytics 4 o Meta Pixel. Déjalos en blanco para no cargar
            ningún script externo.
          </p>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <Field
              label="Google Analytics 4 (Measurement ID)"
              value={form.ga4MeasurementId}
              onChange={(value) => update('ga4MeasurementId', value)}
            />
            <Field
              label="Meta Pixel ID"
              value={form.metaPixelId}
              onChange={(value) => update('metaPixelId', value)}
            />
          </div>
          <p className="mt-3 text-sm text-muted">Ejemplos: G-XXXXXXXXXX y el identificador numérico del píxel.</p>
          {trackingError ? <p className="mt-3 text-sm">{trackingError}</p> : null}
        </section>

        {error ? <p className="text-sm">{error}</p> : null}
        {saved ? <p className="text-sm text-muted">Los cambios ya están publicados en el sitio.</p> : null}

        <button type="submit" disabled={saving} className="bg-ink px-5 py-3 text-sm text-paper disabled:opacity-50">
          {saving ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </form>
    </main>
  )
}

function updateFaq(
  faqs: FaqItem[],
  index: number,
  next: FaqItem,
  update: <K extends keyof SiteConfig>(key: K, value: SiteConfig[K]) => void,
) {
  update(
    'faqs',
    faqs.map((item, current) => (current === index ? next : item)),
  )
}

function updateColonia(
  colonias: ColoniaItem[],
  index: number,
  next: ColoniaItem,
  update: <K extends keyof SiteConfig>(key: K, value: SiteConfig[K]) => void,
) {
  update(
    'colonias',
    colonias.map((item, current) => (current === index ? next : item)),
  )
}

function updateTestimonial(
  testimonials: Testimonial[],
  index: number,
  next: Testimonial,
  update: <K extends keyof SiteConfig>(key: K, value: SiteConfig[K]) => void,
) {
  update(
    'testimonials',
    testimonials.map((item, current) => (current === index ? next : item)),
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

function Area({
  label,
  value,
  onChange,
  className = '',
}: {
  label: string
  value: string
  onChange: (value: string) => void
  className?: string
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-24 w-full border border-line bg-paper px-3 py-3 text-sm outline-none focus:border-ink"
      />
    </label>
  )
}
