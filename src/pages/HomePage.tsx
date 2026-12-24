import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DocumentTitle } from '../components/DocumentTitle'
import { FaqAccordion } from '../components/FaqAccordion'
import { ListingCard } from '../components/ListingCard'
import { SafeImage } from '../components/SafeImage'
import { SearchBar } from '../components/SearchBar'
import { colonias, steps } from '../data/content'
import { listings } from '../data/listings'
import { catalogPath, emptyFilters, type CatalogFilters } from '../lib/filters'

export function HomePage() {
  const navigate = useNavigate()
  const [filters, setFilters] = useState<CatalogFilters>(emptyFilters)
  const featured = listings.filter((listing) => listing.featured)

  return (
    <main>
      <DocumentTitle title="Livora | Departamentos en renta en CDMX sin aval ni fiador" />
      <section className="relative min-h-[100svh] overflow-hidden">
        <SafeImage
          src="/images/hero/cdmx.jpg"
          alt="Vista de la Ciudad de México"
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(17,17,17,0.38)_0%,rgba(17,17,17,0.28)_38%,rgba(17,17,17,0.62)_100%)]" />
        <div className="relative mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-end px-5 pb-10 pt-28 lg:px-8 lg:pb-14">
          <p className="text-[11px] uppercase tracking-[0.22em] text-white/80">
            Ciudad de México · Contratos a 1 año
          </p>
          <h1 className="mt-5 max-w-3xl font-display text-5xl leading-[0.95] text-white md:text-7xl">
            Hogares en CDMX, sin aval ni fiador.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-white/85 md:text-lg">
            Departamentos seleccionados para estancias de un año. Agenda una visita presencial,
            completa una verificación clara y firma con un proceso pensado para mudarte con calma.
          </p>
          <div className="mt-10">
            <SearchBar
              tone="hero"
              filters={filters}
              onChange={setFilters}
              onSubmit={() => navigate(catalogPath(filters))}
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 lg:px-8 lg:py-28">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Selección Livora</p>
            <h2 className="mt-3 font-display text-4xl text-ink md:text-5xl">Hogares sugeridos</h2>
          </div>
          <Link to="/hogares" className="text-sm text-ink underline decoration-line underline-offset-4">
            Ver todos los hogares
          </Link>
        </div>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {featured.map((listing) => (
            <ListingCard key={listing.slug} listing={listing} />
          ))}
        </div>
      </section>

      <section id="colonias" className="scroll-mt-24 bg-stone py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">La ciudad, por zonas</p>
          <h2 className="mt-3 max-w-xl font-display text-4xl text-ink md:text-5xl">
            Colonias en tendencia
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {colonias.map((colonia) => (
              <Link key={colonia.id} to={colonia.href} className="group block bg-paper">
                <div className="aspect-[4/3] overflow-hidden">
                  <SafeImage
                    src={colonia.image}
                    alt={colonia.name}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="border border-t-0 border-line px-5 py-6">
                  <h3 className="font-display text-3xl text-ink">{colonia.name}</h3>
                  <p className="mt-3 text-sm leading-7 text-muted">{colonia.copy}</p>
                  <p className="mt-5 text-sm text-ink underline decoration-line underline-offset-4">
                    {colonia.cta}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="como-funciona" className="scroll-mt-24 mx-auto max-w-6xl px-5 py-20 lg:px-8 lg:py-28">
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted">El proceso</p>
        <h2 className="mt-3 font-display text-4xl text-ink md:text-5xl">Cómo funciona</h2>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">
          Cuatro pasos sencillos para rentar un hogar en CDMX con contrato a un año y sin aval.
        </p>
        <div className="mt-12 grid gap-px bg-line md:grid-cols-2 xl:grid-cols-4">
          {steps.map((step) => (
            <article key={step.number} className="bg-paper px-6 py-8">
              <p className="font-display text-3xl text-ink">{step.number}</p>
              <h3 className="mt-6 font-display text-2xl leading-tight text-ink">{step.title}</h3>
              <p className="mt-4 text-sm leading-7 text-muted">{step.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="preguntas" className="scroll-mt-24 bg-stone py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Dudas frecuentes</p>
          <h2 className="mt-3 font-display text-4xl text-ink md:text-5xl">Preguntas frecuentes</h2>
          <div className="mt-10">
            <FaqAccordion />
          </div>
        </div>
      </section>
    </main>
  )
}
