import { budgetOptions, typeOptions } from '../data/content'
import { zones } from '../data/listings'
import { filterListings, type CatalogFilters } from '../lib/filters'

type SearchBarProps = {
  filters: CatalogFilters
  onChange: (filters: CatalogFilters) => void
  onSubmit: () => void
  tone?: 'hero' | 'plain'
}

export function SearchBar({ filters, onChange, onSubmit, tone = 'plain' }: SearchBarProps) {
  const matches = filterListings(filters).length
  const fieldClass =
    'w-full appearance-none border-0 bg-transparent px-0 py-2 text-sm text-ink outline-none'

  return (
    <form
      className={`border border-line bg-white ${tone === 'hero' ? 'shadow-[0_24px_60px_rgba(17,17,17,0.12)]' : ''}`}
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
    >
      <div className="grid gap-0 md:grid-cols-3">
        <label className="border-b border-line px-5 py-4 md:border-r md:border-b-0">
          <span className="block text-[11px] uppercase tracking-[0.16em] text-muted">Zona</span>
          <select
            className={fieldClass}
            value={filters.zona}
            onChange={(event) => onChange({ ...filters, zona: event.target.value })}
          >
            <option value="">Todas las zonas</option>
            {zones
              .filter((zone) => zone !== 'Todas')
              .map((zone) => (
                <option key={zone} value={zone}>
                  {zone}
                </option>
              ))}
          </select>
        </label>
        <label className="border-b border-line px-5 py-4 md:border-r md:border-b-0">
          <span className="block text-[11px] uppercase tracking-[0.16em] text-muted">Tipo</span>
          <select
            className={fieldClass}
            value={filters.tipo}
            onChange={(event) => onChange({ ...filters, tipo: event.target.value })}
          >
            {typeOptions.map((option) => (
              <option key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className="border-b border-line px-5 py-4 md:border-b-0">
          <span className="block text-[11px] uppercase tracking-[0.16em] text-muted">
            Presupuesto mensual
          </span>
          <select
            className={fieldClass}
            value={filters.max}
            onChange={(event) => onChange({ ...filters, max: event.target.value })}
          >
            {budgetOptions.map((option) => (
              <option key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-col gap-4 border-t border-line px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <Toggle
            label="Pet friendly"
            active={filters.mascotas}
            onClick={() => onChange({ ...filters, mascotas: !filters.mascotas })}
          />
          <Toggle
            label="Estacionamiento"
            active={filters.estacionamiento}
            onClick={() => onChange({ ...filters, estacionamiento: !filters.estacionamiento })}
          />
          <Toggle
            label="Mantenimiento incluido"
            active={filters.mantenimiento}
            onClick={() => onChange({ ...filters, mantenimiento: !filters.mantenimiento })}
          />
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <p className="text-sm text-muted">
            {matches} {matches === 1 ? 'hogar disponible' : 'hogares disponibles'}
          </p>
          <button
            type="submit"
            className="bg-ink px-5 py-3 text-sm text-paper transition hover:bg-black"
          >
            Buscar hogares
          </button>
        </div>
      </div>
    </form>
  )
}

function Toggle({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`border px-3 py-2 text-xs tracking-[0.04em] transition ${
        active ? 'border-ink bg-ink text-paper' : 'border-line bg-paper text-ink hover:border-ink'
      }`}
    >
      {label}
    </button>
  )
}
