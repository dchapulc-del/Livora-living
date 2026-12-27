import { useState, type FormEvent } from 'react'
import {
  ADMIN_LEAD_SOURCES,
  LEAD_STATUS_LABELS,
  LEAD_STATUSES,
  type AdminLeadSource,
  type AdminProperty,
  type LeadStatus,
  type ManualLeadDraft,
} from './types'

type LeadCreateModalProps = {
  listings: AdminProperty[]
  saving: boolean
  error: string
  onClose: () => void
  onSave: (draft: ManualLeadDraft) => void
}

const emptyDraft: ManualLeadDraft = {
  nombre: '',
  telefono: '',
  correo: '',
  listingSlug: '',
  listingTitle: '',
  source: 'WhatsApp',
  fechaMudanza: '',
  status: 'nuevo',
  fechaSeguimiento: '',
  notas: '',
}

export function LeadCreateModal({ listings, saving, error, onClose, onSave }: LeadCreateModalProps) {
  const [draft, setDraft] = useState<ManualLeadDraft>(emptyDraft)
  const [localError, setLocalError] = useState('')

  function update<K extends keyof ManualLeadDraft>(key: K, value: ManualLeadDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function handlePropertyChange(slug: string) {
    if (!slug) {
      setDraft((current) => ({ ...current, listingSlug: '', listingTitle: '' }))
      return
    }
    const listing = listings.find((item) => item.slug === slug)
    setDraft((current) => ({
      ...current,
      listingSlug: slug,
      listingTitle: listing?.title ?? slug,
    }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft.nombre.trim()) {
      setLocalError('Escribe el nombre del prospecto.')
      return
    }
    if (!draft.telefono.trim() && !draft.correo.trim() && !draft.notas.trim()) {
      setLocalError('Agrega un teléfono, un correo o notas de contacto.')
      return
    }
    setLocalError('')
    onSave({
      ...draft,
      nombre: draft.nombre.trim(),
      telefono: draft.telefono.trim(),
      correo: draft.correo.trim(),
      fechaMudanza: draft.fechaMudanza.trim(),
      fechaSeguimiento: draft.fechaSeguimiento.trim().slice(0, 16),
      notas: draft.notas.trim(),
    })
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-ink/40 px-4 py-8">
      <form
        className="mx-auto w-full max-w-2xl border border-line bg-paper px-5 py-6 md:px-8 md:py-8"
        onSubmit={handleSubmit}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Nuevo lead</p>
            <h2 className="mt-2 font-display text-3xl leading-tight">Registrar prospecto</h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-muted">
              Úsalo para WhatsApp, Messenger, llamadas o referidos. El correo, el teléfono y la fecha de
              mudanza pueden quedar pendientes.
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-sm text-muted hover:text-ink">
            Cerrar
          </button>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <label className="block md:col-span-2">
            <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">Nombre *</span>
            <input
              value={draft.nombre}
              onChange={(event) => update('nombre', event.target.value)}
              autoComplete="name"
              className="w-full border border-line bg-white px-3 py-3 text-sm outline-none focus:border-ink"
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">
              Teléfono / WhatsApp
            </span>
            <input
              value={draft.telefono}
              onChange={(event) => update('telefono', event.target.value)}
              inputMode="tel"
              autoComplete="tel"
              className="w-full border border-line bg-white px-3 py-3 text-sm outline-none focus:border-ink"
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">Correo</span>
            <input
              type="email"
              value={draft.correo}
              onChange={(event) => update('correo', event.target.value)}
              autoComplete="email"
              className="w-full border border-line bg-white px-3 py-3 text-sm outline-none focus:border-ink"
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">Propiedad</span>
            <select
              value={draft.listingSlug}
              onChange={(event) => handlePropertyChange(event.target.value)}
              className="w-full border border-line bg-white px-3 py-3 text-sm outline-none focus:border-ink"
            >
              <option value="">Consulta general / Otra</option>
              {listings.map((listing) => (
                <option key={listing.slug} value={listing.slug}>
                  {listing.title}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">Canal de origen</span>
            <select
              value={draft.source}
              onChange={(event) => update('source', event.target.value as AdminLeadSource)}
              className="w-full border border-line bg-white px-3 py-3 text-sm outline-none focus:border-ink"
            >
              {ADMIN_LEAD_SOURCES.map((source) => (
                <option key={source} value={source}>
                  {source}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">
              Fecha estimada de mudanza (opcional)
            </span>
            <input
              type="date"
              value={draft.fechaMudanza}
              onChange={(event) => update('fechaMudanza', event.target.value)}
              className="w-full border border-line bg-white px-3 py-3 text-sm outline-none focus:border-ink"
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">Estatus inicial</span>
            <select
              value={draft.status}
              onChange={(event) => update('status', event.target.value as LeadStatus)}
              className="w-full border border-line bg-white px-3 py-3 text-sm outline-none focus:border-ink"
            >
              {LEAD_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {LEAD_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </label>
          <label className="block md:col-span-2">
            <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">
              Próximo seguimiento (opcional)
            </span>
            <input
              type="datetime-local"
              value={draft.fechaSeguimiento}
              onChange={(event) => update('fechaSeguimiento', event.target.value)}
              className="w-full border border-line bg-white px-3 py-3 text-sm outline-none focus:border-ink"
            />
          </label>
          <label className="block md:col-span-2">
            <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">Notas</span>
            <textarea
              value={draft.notas}
              onChange={(event) => update('notas', event.target.value)}
              placeholder="Ej. Llegó por Messenger: facebook.com/messages/t/123. Preguntó por Bucareli."
              className="min-h-24 w-full border border-line bg-white px-3 py-3 text-sm outline-none focus:border-ink"
            />
          </label>
        </div>

        {localError || error ? <p className="mt-5 text-sm">{localError || error}</p> : null}

        <div className="mt-6 flex flex-wrap gap-3">
          <button type="submit" disabled={saving} className="bg-ink px-4 py-2.5 text-sm text-paper disabled:opacity-50">
            {saving ? 'Guardando…' : 'Guardar lead'}
          </button>
          <button type="button" onClick={onClose} className="border border-line px-4 py-2.5 text-sm">
            Cancelar
          </button>
        </div>
      </form>
    </div>
  )
}
