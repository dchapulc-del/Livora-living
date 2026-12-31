import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DocumentTitle } from '../components/DocumentTitle'
import { ListingCard } from '../components/ListingCard'
import { SearchBar } from '../components/SearchBar'
import { useSiteData } from '../context/useSiteData'
import { useLanguage } from '../i18n/useLanguage'
import { localizeListing } from '../i18n/listingCopy'
import {
  emptyFilters,
  filterListings,
  filtersToParams,
  parseFilters,
  type CatalogFilters,
} from '../lib/filters'

export function CatalogPage() {
  const { listings, siteConfig } = useSiteData()
  const { locale, t } = useLanguage()
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(params), [params])
  const localized = useMemo(
    () => listings.map((listing) => localizeListing(listing, locale)),
    [listings, locale],
  )
  const results = useMemo(() => filterListings(filters, localized), [filters, localized])

  function update(next: CatalogFilters) {
    setParams(filtersToParams(next), { replace: true })
  }

  const typeLabel =
    filters.tipo === 'loft'
      ? t('typeLoft')
      : filters.tipo === '1'
        ? t('typeOne')
        : filters.tipo === '2'
          ? t('typeTwo')
          : t('anyType')
  const budgetLabel =
    filters.max === '15000'
      ? t('budget15')
      : filters.max === '20000'
        ? t('budget20')
        : filters.max === '25000'
          ? t('budget25')
          : filters.max === '30000'
            ? t('budget30')
            : filters.max === '35000'
              ? t('budget35')
              : filters.max === '35000+'
                ? t('budgetOver')
                : t('anyBudget')

  return (
    <main className="mx-auto max-w-6xl px-5 pb-20 pt-28 lg:px-8">
      <DocumentTitle title={`${t('catalogTitle')} | ${siteConfig.brandName}`} />
      <p className="text-[11px] uppercase tracking-[0.18em] text-muted">{t('catalogEyebrow')}</p>
      <div className="mt-3 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <h1 className="font-display text-4xl text-ink md:text-5xl">{t('catalogTitle')}</h1>
        <p className="text-sm text-muted">
          {results.length} {results.length === 1 ? t('catalogCountOne') : t('catalogCountMany')} · {t('catalogStay')}
        </p>
      </div>

      <div className="mt-10">
        <SearchBar filters={filters} onChange={update} onSubmit={() => update(filters)} />
      </div>

      <div className="mt-6 grid gap-4 border border-line bg-white p-5 md:grid-cols-[1fr_auto_auto] md:items-end">
        <label>
          <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">
            {t('search')}
          </span>
          <input
            value={filters.q}
            onChange={(event) => update({ ...filters, q: event.target.value })}
            placeholder={t('searchPlaceholder')}
            className="w-full border border-line bg-paper px-3 py-3 text-sm outline-none focus:border-ink"
          />
        </label>
        <label>
          <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">
            {t('sort')}
          </span>
          <select
            value={filters.orden}
            onChange={(event) => update({ ...filters, orden: event.target.value })}
            className="w-full border border-line bg-paper px-3 py-3 text-sm outline-none focus:border-ink"
          >
            <option value="">{t('sortRelevance')}</option>
            <option value="precio-asc">{t('sortPriceAsc')}</option>
            <option value="precio-desc">{t('sortPriceDesc')}</option>
          </select>
        </label>
        <button
          type="button"
          className="border border-line px-4 py-3 text-sm text-ink"
          onClick={() => update(emptyFilters)}
        >
          {t('clearFilters')}
        </button>
      </div>

      <div className="mt-4 hidden text-xs text-muted md:block">
        {t('activeFilters')}{' '}
        {[filters.zona || t('allZones'), typeLabel, budgetLabel].join(' · ')}
      </div>

      {results.length === 0 ? (
        <div className="mt-16 border border-line bg-white px-6 py-16 text-center">
          <h2 className="font-display text-2xl text-ink md:text-3xl">{t('noResultsTitle')}</h2>
          <p className="mt-3 text-sm text-muted">{t('noResultsCopy')}</p>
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
