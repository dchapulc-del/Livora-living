import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DocumentTitle } from '../components/DocumentTitle'
import { ListingCard } from '../components/ListingCard'
import { SearchBar } from '../components/SearchBar'
import { useSiteData } from '../context/useSiteData'
import { budgetOptions, typeOptions } from '../data/content'
import {
  emptyFilters,
  filterListings,
  filtersToParams,
  parseFilters,
  type CatalogFilters,
} from '../lib/filters'

export function CatalogPage() {
  const { listings, siteConfig } = useSiteData()
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(params), [params])
  const results = useMemo(() => filterListings(filters, listings), [filters, listings])

  function update(next: CatalogFilters) {
    setParams(filtersToParams(next), { replace: true })
  }

  return (
    <main className="mx-auto max-w-6xl px-5 pb-20 pt-28 lg:px-8">
      <DocumentTitle title={`Hogares en renta | ${siteConfig.brandName}`} />
      <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Catálogo</p>
      <div className="mt-3 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <h1 className="font-display text-4xl text-ink md:text-5xl">Hogares en renta</h1>
        <p className="text-sm text-muted">
          {results.length} {results.length === 1 ? 'hogar' : 'hogares'} · contrato estándar de 12
          meses
        </p>
      </div>

      <div className="mt-10">
        <SearchBar filters={filters} onChange={update} onSubmit={() => update(filters)} />
      </div>

      <div className="mt-6 grid gap-4 border border-line bg-white p-5 md:grid-cols-[1fr_auto_auto] md:items-end">
        <label>
          <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">
            Buscar
          </span>
          <input
            value={filters.q}
            onChange={(event) => update({ ...filters, q: event.target.value })}
            placeholder="Toreo, loft, Juárez…"
            className="w-full border border-line bg-paper px-3 py-3 text-sm outline-none focus:border-ink"
          />
        </label>
        <label>
          <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">
            Ordenar
          </span>
          <select
            value={filters.orden}
            onChange={(event) => update({ ...filters, orden: event.target.value })}
            className="w-full border border-line bg-paper px-3 py-3 text-sm outline-none focus:border-ink"
          >
            <option value="">Relevancia</option>
            <option value="precio-asc">Precio: menor a mayor</option>
            <option value="precio-desc">Precio: mayor a menor</option>
          </select>
        </label>
        <button
          type="button"
          className="border border-line px-4 py-3 text-sm text-ink"
          onClick={() => update(emptyFilters)}
        >
          Limpiar filtros
        </button>
      </div>

      <div className="mt-4 hidden text-xs text-muted md:block">
        Filtros activos:{' '}
        {[
          filters.zona || 'Todas las zonas',
          typeOptions.find((option) => option.value === filters.tipo)?.label ?? 'Cualquier tipo',
          budgetOptions.find((option) => option.value === filters.max)?.label ?? 'Cualquier presupuesto',
        ].join(' · ')}
      </div>

      {results.length === 0 ? (
        <div className="mt-16 border border-line bg-white px-6 py-16 text-center">
          <h2 className="font-display text-2xl text-ink md:text-3xl">No hay hogares con esos filtros</h2>
          <p className="mt-3 text-sm text-muted">Prueba otra zona, otro presupuesto o limpia la búsqueda.</p>
        </div>
      ) : (
        <div className="mt-12 grid gap-8 md:grid-cols-2 xl:grid-cols-3">
          {results.map((listing) => (
            <ListingCard key={listing.slug} listing={listing} />
          ))}
        </div>
      )}
    </main>
  )
}
