import { Search } from 'lucide-react'
import { useSiteData } from '../context/useSiteData'
import { zonesFromListings } from '../data/listings'
import { useLanguage } from '../i18n/useLanguage'
import { filterListings, type CatalogFilters } from '../lib/filters'

type SearchBarProps = {
  filters: CatalogFilters
  onChange: (filters: CatalogFilters) => void
  onSubmit: () => void
  tone?: 'hero' | 'plain'
}

export function SearchBar({ filters, onChange, onSubmit, tone = 'plain' }: SearchBarProps) {
  const { listings } = useSiteData()
  const { t } = useLanguage()
  const matches = filterListings(filters, listings).length
  const zones = zonesFromListings(listings)
  const typeOptions = [
    { label: t('typeAny'), value: '' },
    { label: t('typeLoft'), value: 'loft' },
    { label: t('typeOne'), value: '1' },
    { label: t('typeTwo'), value: '2' },
  ]
  const budgetOptions = [
    { label: t('budgetAny'), value: '' },
    { label: t('budget15'), value: '15000' },
    { label: t('budget20'), value: '20000' },
    { label: t('budget25'), value: '25000' },
    { label: t('budget30'), value: '30000' },
    { label: t('budget35'), value: '35000' },
    { label: t('budgetOver'), value: '35000+' },
  ]
  const isHero = tone === 'hero'
  const optionClass = isHero ? 'bg-[#141414] text-white' : 'bg-[#fbfbf9] text-[#111111]'
  const fieldClass = isHero
    ? 'hero-search-select w-full appearance-none border-0 bg-transparent px-0 py-0.5 pr-6 text-sm font-medium text-white outline-none'
    : 'w-full appearance-none border-0 bg-transparent px-0 py-0.5 pr-6 text-sm font-medium text-ink outline-none'
  const labelClass = isHero
    ? 'block text-[11px] font-medium tracking-[0.04em] text-white/70'
    : 'block text-[11px] font-medium tracking-[0.04em] text-muted'
  const segmentClass = isHero
    ? 'relative flex min-w-0 flex-1 cursor-pointer flex-col justify-center rounded-xl px-5 py-3 transition hover:bg-white/10 md:rounded-full md:px-6 md:py-3.5'
    : 'relative flex min-w-0 flex-1 cursor-pointer flex-col justify-center rounded-xl px-4 py-2.5 transition hover:bg-stone md:rounded-full md:px-5'

  return (
    <form
      className={isHero ? 'hero-search' : undefined}
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
    >
      <div
        className={
          isHero
            ? 'rounded-2xl border border-white/20 bg-black/65 p-2 shadow-2xl backdrop-blur-md md:rounded-full'
            : 'rounded-2xl border border-line bg-white p-2 shadow-sm md:rounded-full'
        }
      >
        <div
          className={`flex flex-col md:flex-row md:items-center ${
            isHero ? 'divide-y divide-white/15 md:divide-x md:divide-y-0' : 'divide-y divide-line md:divide-x md:divide-y-0'
          }`}
        >
          <label className={segmentClass}>
            <span className={labelClass}>{t('zoneLabel')}</span>
            <select
              className={fieldClass}
              value={filters.zona}
              onChange={(event) => onChange({ ...filters, zona: event.target.value })}
            >
              <option className={optionClass} value="">
                {t('allZones')}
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
          <label className={segmentClass}>
            <span className={labelClass}>{t('bedroomsLabel')}</span>
            <select
              className={fieldClass}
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
          {isHero ? null : (
            <label className={segmentClass}>
              <span className={labelClass}>{t('budgetLabel')}</span>
              <select
                className={fieldClass}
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
          )}
          <div className="flex shrink-0 items-center p-1 md:pl-2">
            <button
              type="submit"
              className={
                isHero
                  ? 'inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#fbfbf9] px-5 py-3 text-sm font-semibold text-[#111111] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:w-auto md:px-6'
                  : 'inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper transition hover:bg-black md:w-auto md:px-6'
              }
            >
              <Search aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
              {t('searchAction')}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <Toggle
            tone={tone}
            label={t('petFriendly')}
            active={filters.mascotas}
            onClick={() => onChange({ ...filters, mascotas: !filters.mascotas })}
          />
          <Toggle
            tone={tone}
            label={t('parking')}
            active={filters.estacionamiento}
            onClick={() => onChange({ ...filters, estacionamiento: !filters.estacionamiento })}
          />
          <Toggle
            tone={tone}
            label={t('maintenanceIncluded')}
            active={filters.mantenimiento}
            onClick={() => onChange({ ...filters, mantenimiento: !filters.mantenimiento })}
          />
        </div>
        <p className={`text-sm ${isHero ? 'text-white/80' : 'text-muted'}`}>
          {matches} {matches === 1 ? t('homesAvailableOne') : t('homesAvailableMany')}
        </p>
      </div>
    </form>
  )
}

function Chevron({ tone }: { tone: 'hero' | 'plain' }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute right-4 bottom-[0.85rem] text-xs md:right-5 ${
        tone === 'hero' ? 'text-white/75' : 'text-muted'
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
      ? 'border-white bg-white text-[#111111]'
      : 'border-white/25 bg-white/5 text-white hover:border-white/55 hover:bg-white/10'
    : active
      ? 'border-ink bg-ink text-paper'
      : 'border-line bg-paper text-ink hover:border-ink'

  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-2 text-xs tracking-[0.04em] transition ${className}`}
    >
      {label}
    </button>
  )
}
