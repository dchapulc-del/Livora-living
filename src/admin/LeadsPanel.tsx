import { useMemo, useState } from 'react'
import { leadWhatsappMessage, whatsappHref, whatsappNumber } from '../data/contact'
import { displayAttributionValue, displaySourceLabel } from '../lib/leadSource'
import { LEAD_STATUS_LABELS, LEAD_STATUSES, type AdminLead, type LeadStatus } from './types'

type LeadsPanelProps = {
  leads: AdminLead[]
  storageConfigured: boolean
  emailAlertsConfigured: boolean
  webhookAlertsConfigured: boolean
  brandName: string
  createdNotice?: string
  onCreate: () => void
  onStatusChange: (lead: AdminLead, status: LeadStatus) => void
  onFollowUpSave: (lead: AdminLead, payload: { notas: string; fechaSeguimiento: string }) => Promise<void>
  onDelete: (lead: AdminLead) => void
}

function formatLeadDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('es-MX', {
    timeZone: 'America/Mexico_City',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function displayContactValue(value: string | undefined, emptyLabel: string): string {
  return value?.trim() ? value.trim() : emptyLabel
}

function formatMoveDate(value: string): string {
  if (!value.trim()) return 'Sin fecha'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, (month ?? 1) - 1, day ?? 1))
  return new Intl.DateTimeFormat('es-MX', {
    timeZone: 'UTC',
    dateStyle: 'medium',
  }).format(date)
}

function formatFollowUp(value: string): string {
  if (!value) return ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return formatMoveDate(value)
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function followUpInputValue(value: string): string {
  if (!value) return ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return `${value}T09:00`
  return value.slice(0, 16)
}

export function LeadsPanel({
  leads,
  storageConfigured,
  emailAlertsConfigured,
  webhookAlertsConfigured,
  brandName,
  createdNotice = '',
  onCreate,
  onStatusChange,
  onFollowUpSave,
  onDelete,
}: LeadsPanelProps) {
  const [status, setStatus] = useState('')
  const [query, setQuery] = useState('')
  const alertsActive = emailAlertsConfigured || webhookAlertsConfigured

  const filtered = useMemo(() => {
    const sorted = [...leads].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    const needle = query.trim().toLowerCase()
    return sorted.filter((lead) => {
      if (status && lead.status !== status) return false
      if (!needle) return true
      const haystack = [
        lead.nombre,
        lead.correo,
        lead.telefono,
        lead.listingTitle,
        lead.listingSlug,
        lead.mensaje,
        lead.notas,
        displaySourceLabel(lead),
        lead.sourceLabel,
        lead.utmSource,
        lead.utmMedium,
        lead.utmCampaign,
        lead.utmContent,
        lead.referrer,
        lead.landingPath,
        lead.sourcePath,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(needle)
    })
  }, [leads, query, status])

  const totals = {
    total: leads.length,
    nuevo: leads.filter((item) => item.status === 'nuevo').length,
    contactado: leads.filter((item) => item.status === 'contactado').length,
    visita: leads.filter((item) => item.status === 'visita_agendada').length,
  }

  return (
    <main className="px-5 py-8 lg:px-10 lg:py-10">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Solicitudes</p>
          <h1 className="mt-3 font-display text-3xl md:text-4xl">Leads</h1>
        </div>
        <div className="flex flex-col items-start gap-3 md:items-end">
          <p className="text-sm text-muted">
            {filtered.length} {filtered.length === 1 ? 'solicitud' : 'solicitudes'}
          </p>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={onCreate} className="bg-ink px-4 py-2.5 text-sm text-paper">
              + Nuevo lead
            </button>
            <button
              type="button"
              className="border border-ink px-4 py-2.5 text-sm"
              onClick={() => exportLeadsCsv(filtered, brandName)}
            >
              Exportar CSV
            </button>
          </div>
        </div>
      </div>

      {createdNotice ? (
        <p className="mt-4 border border-line bg-white px-4 py-3 text-sm">{createdNotice}</p>
      ) : null}

      <p className="mt-4 text-sm text-muted">
        {alertsActive ? 'Alertas activas' : 'Alertas pendientes de configurar'}.
      </p>

      {!storageConfigured ? (
        <p className="mt-6 border border-line bg-white px-4 py-3 text-sm text-muted">
          El almacenamiento de solicitudes aún no está disponible. Revisa que Vercel Blob esté conectado.
        </p>
      ) : null}

      <div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-4">
        <Summary label="Total" value={totals.total} />
        <Summary label="Nuevos" value={totals.nuevo} />
        <Summary label="Contactados" value={totals.contactado} />
        <Summary label="Visitas" value={totals.visita} />
      </div>

      <div className="mt-6 grid gap-5 border border-line bg-white p-5 md:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">Estatus</span>
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="w-full border border-line bg-paper px-3 py-3 text-sm outline-none focus:border-ink"
          >
            <option value="">Todos</option>
            {LEAD_STATUSES.map((item) => (
              <option key={item} value={item}>
                {LEAD_STATUS_LABELS[item]}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">Buscar</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Nombre, correo, propiedad u origen"
            className="w-full border border-line bg-paper px-3 py-3 text-sm outline-none focus:border-ink"
          />
        </label>
      </div>

      <div className="mt-8 divide-y divide-line border border-line bg-white">
        {filtered.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-muted">No hay solicitudes con ese filtro.</p>
        ) : (
          filtered.map((lead) => {
            const interest = lead.listingTitle || (lead.listingSlug ? lead.listingSlug : 'Consulta general')
            const origen = displaySourceLabel(lead)
            const phone = lead.telefono?.trim() ?? ''
            const email = lead.correo?.trim() ?? ''
            const prospectWhatsapp = phone
              ? whatsappHref(
                  leadWhatsappMessage({
                    nombre: lead.nombre,
                    listingTitle: interest,
                    brandName,
                  }),
                  phone,
                )
              : ''
            return (
              <article
                key={lead.id}
                className={`grid gap-5 px-5 py-5 lg:grid-cols-[1fr_auto] lg:items-start ${
                  lead.fechaSeguimiento ? 'bg-stone/70' : ''
                }`}
              >
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-muted">
                    {formatLeadDate(lead.createdAt)} · {LEAD_STATUS_LABELS[lead.status]}
                    {lead.fechaSeguimiento ? ` · Seguimiento ${formatFollowUp(lead.fechaSeguimiento)}` : ''}
                  </p>
                  <h2 className="mt-2 font-display text-2xl leading-snug">{lead.nombre}</h2>
                  <p className="mt-2 text-sm text-ink">{interest}</p>
                  <p className="mt-2 text-sm text-ink">
                    Origen: <span className="font-medium">{origen}</span>
                  </p>
                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">Teléfono</dt>
                      <dd className="mt-1 text-ink">{displayContactValue(phone, '—')}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">Correo</dt>
                      <dd className="mt-1 break-all text-ink">
                        {email ? (
                          <a href={`mailto:${email}`} className="underline decoration-line underline-offset-4">
                            {email}
                          </a>
                        ) : (
                          'Sin correo'
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">Mudanza</dt>
                      <dd className="mt-1 text-ink">{formatMoveDate(lead.fechaMudanza ?? '')}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">Plazo</dt>
                      <dd className="mt-1 text-ink">{lead.plazo ? `${lead.plazo} meses` : '—'}</dd>
                    </div>
                  </dl>
                  {lead.mensaje ? (
                    <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">{lead.mensaje}</p>
                  ) : (
                    <p className="mt-4 text-sm text-muted">Sin mensaje adicional.</p>
                  )}
                  <dl className="mt-4 grid gap-3 border border-line bg-paper px-4 py-4 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">Origen</dt>
                      <dd className="mt-1 text-ink">{origen}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">Página de entrada</dt>
                      <dd className="mt-1 break-all text-ink">{displayAttributionValue(lead.landingPath)}</dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">Referrer</dt>
                      <dd className="mt-1 break-all text-ink">{displayAttributionValue(lead.referrer)}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">UTM source</dt>
                      <dd className="mt-1 break-all text-ink">{displayAttributionValue(lead.utmSource)}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">UTM medium</dt>
                      <dd className="mt-1 break-all text-ink">{displayAttributionValue(lead.utmMedium)}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">UTM campaign</dt>
                      <dd className="mt-1 break-all text-ink">{displayAttributionValue(lead.utmCampaign)}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">UTM content</dt>
                      <dd className="mt-1 break-all text-ink">{displayAttributionValue(lead.utmContent)}</dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">Página del formulario</dt>
                      <dd className="mt-1 break-all text-ink">{lead.sourcePath || '—'}</dd>
                    </div>
                  </dl>
                  <LeadFollowUp lead={lead} onSave={onFollowUpSave} />
                </div>
                <div className="flex flex-col gap-3 lg:min-w-52">
                  <label>
                    <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">
                      Cambiar estatus
                    </span>
                    <select
                      value={lead.status}
                      onChange={(event) => onStatusChange(lead, event.target.value as LeadStatus)}
                      className="w-full border border-line bg-paper px-3 py-2.5 text-sm outline-none focus:border-ink"
                    >
                      {LEAD_STATUSES.map((item) => (
                        <option key={item} value={item}>
                          {LEAD_STATUS_LABELS[item]}
                        </option>
                      ))}
                    </select>
                  </label>
                  {prospectWhatsapp ? (
                    <a
                      href={prospectWhatsapp}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center bg-ink px-4 py-2.5 text-sm text-paper"
                    >
                      WhatsApp
                    </a>
                  ) : null}
                  {whatsappNumber(phone) ? (
                    <p className="text-xs text-muted">wa.me/{whatsappNumber(phone)}</p>
                  ) : null}
                  <button
                    type="button"
                    className="text-left text-sm text-muted underline decoration-line underline-offset-4 hover:text-ink"
                    onClick={() => onDelete(lead)}
                  >
                    Eliminar
                  </button>
                </div>
              </article>
            )
          })
        )}
      </div>
    </main>
  )
}

function LeadFollowUp({
  lead,
  onSave,
}: {
  lead: AdminLead
  onSave: (lead: AdminLead, payload: { notas: string; fechaSeguimiento: string }) => Promise<void>
}) {
  const [notas, setNotas] = useState(lead.notas ?? '')
  const [fechaSeguimiento, setFechaSeguimiento] = useState(followUpInputValue(lead.fechaSeguimiento ?? ''))
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const dirty =
    notas !== (lead.notas ?? '') || fechaSeguimiento !== followUpInputValue(lead.fechaSeguimiento ?? '')

  async function save() {
    if (!dirty || saving) return
    setSaving(true)
    setError('')
    try {
      await onSave(lead, {
        notas,
        fechaSeguimiento: fechaSeguimiento.trim().slice(0, 16),
      })
      setSaved(true)
      window.setTimeout(() => setSaved(false), 2200)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el seguimiento.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className={`mt-5 border px-4 py-4 ${lead.fechaSeguimiento ? 'border-ink bg-white' : 'border-line bg-paper'}`}
    >
      <p className="text-[11px] uppercase tracking-[0.16em] text-muted">Seguimiento interno</p>
      <label className="mt-3 block">
        <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">Notas internas</span>
        <textarea
          value={notas}
          onChange={(event) => setNotas(event.target.value)}
          onBlur={() => void save()}
          placeholder="Ej. Confirmó visita el sábado 11am, trae aval en CDMX"
          className="min-h-20 w-full border border-line bg-white px-3 py-3 text-sm outline-none focus:border-ink"
        />
      </label>
      <label className="mt-3 block">
        <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">
          Próximo seguimiento / visita
        </span>
        <input
          type="datetime-local"
          value={fechaSeguimiento}
          onChange={(event) => setFechaSeguimiento(event.target.value)}
          onBlur={() => void save()}
          className="w-full border border-line bg-white px-3 py-3 text-sm outline-none focus:border-ink"
        />
      </label>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => void save()}
          disabled={!dirty || saving}
          className="border border-ink px-4 py-2 text-sm disabled:opacity-40"
        >
          {saving ? 'Guardando…' : 'Guardar'}
        </button>
        {saved ? <p className="text-xs text-muted">Seguimiento guardado.</p> : null}
        {error ? <p className="text-xs">{error}</p> : null}
      </div>
    </div>
  )
}

function csvEscape(value: string): string {
  const guarded = /^[=+\-@]/.test(value) ? `'${value}` : value
  if (/[",\n]/.test(guarded)) return `"${guarded.replaceAll('"', '""')}"`
  return guarded
}

function csvFilename(brandName: string): string {
  const slug = brandName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return `leads-${slug || 'sitio'}.csv`
}

function exportLeadsCsv(leads: AdminLead[], brandName: string) {
  const header = [
    'Fecha CDMX',
    'Estatus',
    'Nombre',
    'WhatsApp',
    'Correo',
    'Propiedad',
    'Fecha de mudanza',
    'Mensaje',
    'Origen',
    'Página de entrada',
    'Referrer',
    'UTM source',
    'UTM medium',
    'UTM campaign',
    'UTM content',
    'Página del formulario',
    'Próximo seguimiento',
    'Notas',
  ]
  const rows = leads.map((lead) => [
    formatLeadDate(lead.createdAt),
    LEAD_STATUS_LABELS[lead.status],
    lead.nombre,
    lead.telefono || '',
    lead.correo || '',
    lead.listingTitle || lead.listingSlug || 'Consulta general',
    lead.fechaMudanza || '',
    lead.mensaje,
    displaySourceLabel(lead),
    lead.landingPath || '',
    lead.referrer || '',
    lead.utmSource || '',
    lead.utmMedium || '',
    lead.utmCampaign || '',
    lead.utmContent || '',
    lead.sourcePath,
    lead.fechaSeguimiento || '',
    lead.notas || '',
  ])
  const csv = `\uFEFF${[header, ...rows].map((row) => row.map((cell) => csvEscape(String(cell ?? ''))).join(',')).join('\n')}`
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = csvFilename(brandName)
  link.click()
  URL.revokeObjectURL(url)
}

function Summary({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-paper px-5 py-5">
      <p className="text-[11px] uppercase tracking-[0.16em] text-muted">{label}</p>
      <p className="mt-2 font-display text-3xl leading-none">{value}</p>
    </div>
  )
}
