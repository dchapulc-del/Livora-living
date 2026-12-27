import { useState, type FormEvent } from 'react'
import { SafeImage } from '../components/SafeImage'
import type { ListingImage } from '../data/listings'
import { uploadImage } from './api'
import type { PropertyDraft } from './types'
import { sanitizeMediaUrl } from '../lib/safeUrl'

type PropertyEditorProps = {
  draft: PropertyDraft
  saving: boolean
  error: string
  onChange: (draft: PropertyDraft) => void
  onClose: () => void
  onSave: () => void
}

const DEFAULT_ZONES = ['Toreo', 'Bucareli', 'Los Pinos']

export function PropertyEditor({ draft, saving, error, onChange, onClose, onSave }: PropertyEditorProps) {
  const [uploading, setUploading] = useState(false)
  const [photoError, setPhotoError] = useState('')
  const [manualUrl, setManualUrl] = useState('')
  const [uploadNote, setUploadNote] = useState('')

  function update<K extends keyof PropertyDraft>(key: K, value: PropertyDraft[K]) {
    onChange({ ...draft, [key]: value })
  }

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    setPhotoError('')
    setUploading(true)
    try {
      const uploaded: ListingImage[] = []
      for (const file of Array.from(files)) {
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
          throw new Error('Solo se aceptan imágenes JPG, PNG o WebP.')
        }
        const uploadedImage = await uploadImage(file, 'photo')
        uploaded.push({
          src: uploadedImage.url,
          alt: `${draft.title || 'Propiedad'}, fotografía`,
        })
        if (uploadedImage.savedLabel) setUploadNote(uploadedImage.savedLabel)
      }
      update('images', [...draft.images, ...uploaded])
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'No se pudieron subir las fotos.')
    } finally {
      setUploading(false)
    }
  }

  function makeCover(index: number) {
    if (index === 0) return
    const next = [...draft.images]
    const [selected] = next.splice(index, 1)
    if (!selected) return
    update('images', [selected, ...next])
  }

  function removeImage(index: number) {
    update(
      'images',
      draft.images.filter((_, current) => current !== index),
    )
  }

  function addManualUrl() {
    const src = sanitizeMediaUrl(manualUrl)
    if (!src) {
      setPhotoError('Usa una ruta local o una URL https para la fotografía.')
      return
    }
    update('images', [...draft.images, { src, alt: `${draft.title || 'Propiedad'}, fotografía` }])
    setManualUrl('')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSave()
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-ink/40 px-4 py-8">
      <form
        className="mx-auto w-full max-w-3xl border border-line bg-paper px-5 py-6 md:px-8 md:py-8"
        onSubmit={handleSubmit}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">
              {draft.slug ? 'Editar propiedad' : 'Nueva propiedad'}
            </p>
            <h2 className="mt-2 font-display text-3xl leading-tight">
              {draft.title || 'Ficha del departamento'}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="text-sm text-muted hover:text-ink">
            Cerrar
          </button>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <Field label="Título" value={draft.title} onChange={(value) => update('title', value)} />
          <Field label="Colonia" value={draft.neighborhood} onChange={(value) => update('neighborhood', value)} />
          <label className="block">
            <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">Zona</span>
            <input
              list="livora-zones"
              value={draft.zone}
              onChange={(event) => update('zone', event.target.value)}
              className="w-full border border-line bg-white px-3 py-3 text-sm outline-none focus:border-ink"
            />
            <datalist id="livora-zones">
              {DEFAULT_ZONES.map((zone) => (
                <option key={zone} value={zone} />
              ))}
            </datalist>
          </label>
          <Field
            label="Ubicación"
            value={draft.address}
            onChange={(value) => update('address', value)}
          />
          <Field
            label="Precio mensual (MXN)"
            type="number"
            value={draft.price}
            onChange={(value) => update('price', value)}
          />
          <Field
            label="Estancia mínima"
            value={draft.minStay}
            onChange={(value) => update('minStay', value)}
          />
          <Field
            label="Recámaras"
            type="number"
            value={draft.bedrooms}
            onChange={(value) => update('bedrooms', value)}
          />
          <Field
            label="Baños"
            type="number"
            value={draft.bathrooms}
            onChange={(value) => update('bathrooms', value)}
          />
          <Field label="m²" type="number" value={draft.areaM2} onChange={(value) => update('areaM2', value)} />
          <label className="block">
            <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">
              Requisitos
            </span>
            <select
              value={draft.requirements}
              onChange={(event) => update('requirements', event.target.value)}
              className="w-full border border-line bg-white px-3 py-3 text-sm outline-none focus:border-ink"
            >
              {['Aval', 'Póliza jurídica', 'Aval o póliza jurídica', 'Aval o póliza jurídica, según el arrendador']
                .concat(draft.requirements ? [draft.requirements] : [])
                .filter((value, index, list) => list.indexOf(value) === index)
                .map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">Amueblado</span>
            <select
              value={draft.furnished ? 'si' : 'no'}
              onChange={(event) => update('furnished', event.target.value === 'si')}
              className="w-full border border-line bg-white px-3 py-3 text-sm outline-none focus:border-ink"
            >
              <option value="si">Sí, amueblado</option>
              <option value="no">No amueblado</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">Estatus</span>
            <select
              value={draft.status}
              onChange={(event) => update('status', event.target.value as PropertyDraft['status'])}
              className="w-full border border-line bg-white px-3 py-3 text-sm outline-none focus:border-ink"
            >
              <option value="available">Disponible</option>
              <option value="paused">Pausada</option>
              <option value="rented">Rentada</option>
            </select>
          </label>
          <Field
            label="Disponibilidad"
            value={draft.availableFrom}
            onChange={(value) => update('availableFrom', value)}
          />
          <Field label="Latitud" value={draft.lat} onChange={(value) => update('lat', value)} />
          <Field label="Longitud" value={draft.lng} onChange={(value) => update('lng', value)} />
        </div>

        <div className="mt-5 grid gap-3 border border-line bg-white px-4 py-4 sm:grid-cols-2">
          <Check label="Propiedad sugerida / destacada" checked={draft.featured} onChange={(value) => update('featured', value)} />
          <Check label="Pet friendly" checked={draft.petFriendly} onChange={(value) => update('petFriendly', value)} />
          <Check
            label="Estacionamiento incluido"
            checked={draft.parkingAvailable}
            onChange={(value) => update('parkingAvailable', value)}
          />
          <Check
            label="Mantenimiento incluido"
            checked={draft.maintenanceIncluded}
            onChange={(value) => update('maintenanceIncluded', value)}
          />
        </div>

        <label className="mt-5 block">
          <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">Estacionamiento</span>
          <textarea
            value={draft.parkingNote}
            onChange={(event) => update('parkingNote', event.target.value)}
            className="min-h-20 w-full border border-line bg-white px-3 py-3 text-sm outline-none focus:border-ink"
          />
        </label>
        <label className="mt-5 block">
          <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">Política de mascotas</span>
          <textarea
            value={draft.petNote}
            onChange={(event) => update('petNote', event.target.value)}
            className="min-h-20 w-full border border-line bg-white px-3 py-3 text-sm outline-none focus:border-ink"
          />
        </label>
        <label className="mt-5 block">
          <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">Mobiliario</span>
          <textarea
            value={draft.furnishedNote}
            onChange={(event) => update('furnishedNote', event.target.value)}
            className="min-h-20 w-full border border-line bg-white px-3 py-3 text-sm outline-none focus:border-ink"
          />
        </label>
        <label className="mt-5 block">
          <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">
            Puntos cercanos, uno por línea: nombre | lat | lng
          </span>
          <textarea
            value={draft.nearbyPoints}
            onChange={(event) => update('nearbyPoints', event.target.value)}
            className="min-h-28 w-full border border-line bg-white px-3 py-3 text-sm outline-none focus:border-ink"
          />
        </label>

        <div className="mt-5 border border-line bg-white px-4 py-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-muted">Promoción opcional</p>
              <p className="mt-2 text-sm leading-6 text-muted">
                Si dejas estos campos vacíos, la propiedad se muestra sin promoción.
              </p>
            </div>
            {draft.promoBadge || draft.promoDetails ? (
              <button
                type="button"
                className="text-sm text-muted underline decoration-line underline-offset-4 hover:text-ink"
                onClick={() => onChange({ ...draft, promoBadge: '', promoDetails: '' })}
              >
                Quitar promoción
              </button>
            ) : null}
          </div>
          <div className="mt-4 grid gap-4">
            <Field
              label="Título corto de la promoción"
              value={draft.promoBadge}
              onChange={(value) => update('promoBadge', value)}
            />
            <label className="block">
              <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">
                Condiciones de la promoción
              </span>
              <textarea
                value={draft.promoDetails}
                onChange={(event) => update('promoDetails', event.target.value)}
                className="min-h-24 w-full border border-line bg-paper px-3 py-3 text-sm outline-none focus:border-ink"
              />
            </label>
          </div>
        </div>

        <label className="mt-5 block">
          <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">Descripción</span>
          <textarea
            value={draft.description}
            onChange={(event) => update('description', event.target.value)}
            className="min-h-36 w-full border border-line bg-white px-3 py-3 text-sm outline-none focus:border-ink"
          />
        </label>

        <label className="mt-5 block">
          <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">
            Amenidades, una por línea
          </span>
          <textarea
            value={draft.amenities}
            onChange={(event) => update('amenities', event.target.value)}
            className="min-h-28 w-full border border-line bg-white px-3 py-3 text-sm outline-none focus:border-ink"
          />
        </label>

        <section className="mt-8 border-t border-line pt-6">
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Fotos</p>
          <p className="mt-2 text-sm text-muted">
            Sube varias imágenes, elige la portada o agrega una URL. La primera foto es la portada.
          </p>
          <label className="mt-4 inline-flex cursor-pointer border border-ink px-4 py-2.5 text-sm">
            {uploading ? 'Subiendo…' : 'Subir fotos'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              disabled={uploading}
              onChange={(event) => {
                void handleFiles(event.target.files)
                event.target.value = ''
              }}
            />
          </label>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              value={manualUrl}
              onChange={(event) => setManualUrl(event.target.value)}
              placeholder="https://…"
              className="w-full border border-line bg-white px-3 py-3 text-sm outline-none focus:border-ink"
            />
            <button type="button" onClick={addManualUrl} className="border border-line px-4 py-3 text-sm">
              Agregar URL
            </button>
          </div>

          {photoError ? <p className="mt-3 text-sm">{photoError}</p> : null}
          {uploadNote ? <p className="mt-3 text-sm text-muted">{uploadNote}</p> : null}

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {draft.images.map((image, index) => (
              <div key={`${image.src}-${index}`} className="border border-line bg-white">
                <div className="aspect-[4/3] bg-stone">
                  <SafeImage src={image.src} fallback={image.fallback} alt={image.alt} className="h-full w-full object-cover" />
                </div>
                <div className="flex items-center justify-between gap-3 px-3 py-3 text-sm">
                  <span className="text-muted">{index === 0 ? 'Portada' : `Foto ${index + 1}`}</span>
                  <div className="flex gap-3">
                    {index !== 0 ? (
                      <button type="button" className="underline underline-offset-4" onClick={() => makeCover(index)}>
                        Hacer portada
                      </button>
                    ) : null}
                    <button type="button" className="text-muted hover:text-ink" onClick={() => removeImage(index)}>
                      Borrar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {error ? <p className="mt-5 text-sm">{error}</p> : null}

        <div className="mt-8 flex flex-wrap gap-3">
          <button type="submit" disabled={saving} className="bg-ink px-5 py-3 text-sm text-paper disabled:opacity-50">
            {saving ? 'Guardando…' : 'Guardar propiedad'}
          </button>
          <button type="button" onClick={onClose} className="border border-line px-5 py-3 text-sm">
            Cancelar
          </button>
        </div>
      </form>
    </div>
  )
}

function Check({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <label className="flex items-center gap-3 text-sm">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      {label}
    </label>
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
        className="w-full border border-line bg-white px-3 py-3 text-sm outline-none focus:border-ink"
      />
    </label>
  )
}
