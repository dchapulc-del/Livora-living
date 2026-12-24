import { useSiteData } from '../context/useSiteData'
import { budgetOptions, typeOptions } from '../data/content'
import { zonesFromListings } from '../data/listings'
import { filterListings, type CatalogFilters } from '../lib/filters'

type SearchBarProps = {
  filters: CatalogFilters
  onChange: (filters: CatalogFilters) => void
  onSubmit: () => void
  tone?: 'hero' | 'plain'
}

export function SearchBar({ filters, onChange, onSubmit, tone = 'plain' }: SearchBarProps) {
  const { listings } = useSiteData()
  const matches = filterListings(filters, listings).length
  const zones = zonesFromListings(listings)
  const isHero = tone === 'hero'
  const fieldClass = isHero
    ? 'w-full appearance-none border-0 bg-transparent px-0 py-2 pr-6 text-sm text-[#f7f4ee] outline-none'
    : 'w-full appearance-none border-0 bg-transparent px-0 py-2 pr-6 text-sm text-ink outline-none'
  const optionClass = 'bg-[#fbfbf9] text-[#111111]'
  const labelClass = isHero
    ? 'block text-[11px] uppercase tracking-[0.16em] text-[#f7f4ee]/75'
    : 'block text-[11px] uppercase tracking-[0.16em] text-muted'
  const dividerClass = isHero ? 'border-white/20' : 'border-line'

  return (
    <form
      className={
        isHero
          ? 'border border-white/20 bg-black/60 shadow-[0_24px_60px_rgba(0,0,0,0.28)] backdrop-blur-md'
          : 'border border-line bg-white'
      }
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
    >
      <div className="grid gap-0 md:grid-cols-3">
        <label className={`relative border-b px-5 py-4 md:border-r md:border-b-0 ${dividerClass}`}>
          <span className={labelClass}>Zona</span>
          <select
            className={`${fieldClass} ${isHero ? 'focus-visible:text-white' : ''}`}
            value={filters.zona}
            onChange={(event) => onChange({ ...filters, zona: event.target.value })}
          >
            <option className={optionClass} value="">
              Todas las zonas
            </option>
            {zones
              .filter((zone) => zone !== 'Todas')
              .map((zone) => (
                <option className={optionClass} key={zone} value={zone}>
                  {zone}
                </option>
              ))}
          </select>
          <Chevron tone={tone} />
        </label>
        <label className={`relative border-b px-5 py-4 md:border-r md:border-b-0 ${dividerClass}`}>
          <span className={labelClass}>Tipo</span>
          <select
            className={`${fieldClass} ${isHero ? 'focus-visible:text-white' : ''}`}
            value={filters.tipo}
            onChange={(event) => onChange({ ...filters, tipo: event.target.value })}
          >
            {typeOptions.map((option) => (
              <option className={optionClass} key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <Chevron tone={tone} />
        </label>
        <label className={`relative border-b px-5 py-4 md:border-b-0 ${dividerClass}`}>
          <span className={labelClass}>Presupuesto mensual</span>
          <select
            className={`${fieldClass} ${isHero ? 'focus-visible:text-white' : ''}`}
            value={filters.max}
            onChange={(event) => onChange({ ...filters, max: event.target.value })}
          >
            {budgetOptions.map((option) => (
              <option className={optionClass} key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <Chevron tone={tone} />
        </label>
      </div>

      <div
        className={`flex flex-col gap-4 border-t px-5 py-4 lg:flex-row lg:items-center lg:justify-between ${dividerClass}`}
      >
        <div className="flex flex-wrap gap-2">
          <Toggle
            tone={tone}
            label="Pet friendly"
            active={filters.mascotas}
            onClick={() => onChange({ ...filters, mascotas: !filters.mascotas })}
          />
          <Toggle
            tone={tone}
            label="Estacionamiento"
            active={filters.estacionamiento}
            onClick={() => onChange({ ...filters, estacionamiento: !filters.estacionamiento })}
          />
          <Toggle
            tone={tone}
            label="Mantenimiento incluido"
            active={filters.mantenimiento}
            onClick={() => onChange({ ...filters, mantenimiento: !filters.mantenimiento })}
          />
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <p className={`text-sm ${isHero ? 'text-[#f7f4ee]/80' : 'text-muted'}`}>
            {matches} {matches === 1 ? 'hogar disponible' : 'hogares disponibles'}
          </p>
          <button
            type="submit"
            className={
              isHero
                ? 'bg-[#f7f4ee] px-5 py-3 text-sm text-ink transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
                : 'bg-ink px-5 py-3 text-sm text-paper transition hover:bg-black'
            }
          >
            Buscar hogares
          </button>
        </div>
      </div>
    </form>
  )
}

function Chevron({ tone }: { tone: 'hero' | 'plain' }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute right-5 bottom-[1.15rem] text-xs ${
        tone === 'hero' ? 'text-[#f7f4ee]/80' : 'text-muted'
      }`}
    >
      ▾
    </span>
  )
}

function Toggle({
  label,
  active,
  onClick,
  tone,
}: {
  label: string
  active: boolean
  onClick: () => void
  tone: 'hero' | 'plain'
}) {
  const isHero = tone === 'hero'
  const className = isHero
    ? active
      ? 'border-[#f7f4ee] bg-[#f7f4ee] text-ink'
      : 'border-white/25 bg-white/5 text-[#f7f4ee] hover:border-white/55 hover:bg-white/10'
    : active
      ? 'border-ink bg-ink text-paper'
      : 'border-line bg-paper text-ink hover:border-ink'

  return (
    <button
      type="button"
      onClick={onClick}
      className={`border px-3 py-2 text-xs tracking-[0.04em] transition ${className}`}
    >
      {label}
    </button>
  )
}
