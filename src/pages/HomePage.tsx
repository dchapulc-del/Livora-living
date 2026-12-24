import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DocumentTitle } from '../components/DocumentTitle'
import { FaqAccordion } from '../components/FaqAccordion'
import { ListingCard } from '../components/ListingCard'
import { SafeImage } from '../components/SafeImage'
import { SearchBar } from '../components/SearchBar'
import { useSiteData } from '../context/useSiteData'
import { steps } from '../data/content'
import { catalogPath, emptyFilters, type CatalogFilters } from '../lib/filters'

export function HomePage() {
  const navigate = useNavigate()
  const { listings, siteConfig } = useSiteData()
  const [filters, setFilters] = useState<CatalogFilters>(emptyFilters)
  const featured = listings.filter((listing) => listing.featured)
  const colonias = siteConfig.colonias.filter((colonia) => colonia.enabled)
  const testimonials = siteConfig.testimonials

  return (
    <main>
      <DocumentTitle title={`${siteConfig.brandName} | ${siteConfig.heroHeadline}`} />
      <section className="relative min-h-[100svh] overflow-hidden">
        <SafeImage
          src={siteConfig.heroImage}
          alt="Vista de la Ciudad de México"
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(17,17,17,0.46)_0%,rgba(17,17,17,0.4)_34%,rgba(17,17,17,0.8)_100%)]" />
        <div className="relative mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-end px-5 pb-10 pt-28 lg:px-8 lg:pb-14">
          <h1 className="max-w-[21.5rem] text-balance font-display text-[2rem] leading-[1.12] text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.55),0_4px_22px_rgba(0,0,0,0.45)] sm:max-w-2xl sm:text-[2.75rem] sm:leading-[1.08] md:max-w-3xl md:text-5xl md:leading-[1.06] lg:text-[3.5rem]">
            {siteConfig.heroHeadline}
          </h1>
          <p className="mt-4 max-w-[22.5rem] text-pretty text-[0.98rem] font-medium leading-7 text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.75),0_2px_14px_rgba(0,0,0,0.55)] sm:mt-5 sm:max-w-xl sm:text-base sm:leading-7 md:mt-6 md:max-w-2xl md:text-lg md:leading-8">
            {siteConfig.heroSubtitle}
          </p>
          <div className="mt-8 sm:mt-10">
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
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">
              Selección {siteConfig.brandName}
            </p>
            <h2 className="mt-3 font-display text-3xl text-ink md:text-4xl">Hogares sugeridos</h2>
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

      {colonias.length > 0 ? (
        <section id="colonias" className="scroll-mt-24 bg-stone py-20 lg:py-28">
          <div className="mx-auto max-w-6xl px-5 lg:px-8">
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">La ciudad, por zonas</p>
            <h2 className="mt-3 max-w-xl font-display text-3xl text-ink md:text-4xl">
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
                    <h3 className="font-display text-2xl text-ink">{colonia.name}</h3>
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
      ) : null}

      <section id="como-funciona" className="scroll-mt-24 mx-auto max-w-6xl px-5 py-20 lg:px-8 lg:py-28">
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted">El proceso</p>
        <h2 className="mt-3 font-display text-3xl text-ink md:text-4xl">Cómo funciona</h2>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">
          Cuatro pasos claros para rentar un departamento en Ciudad de México, con contrato a un año.
        </p>
        <div className="mt-12 grid gap-px bg-line md:grid-cols-2 xl:grid-cols-4">
          {steps.map((step) => (
            <article key={step.number} className="bg-paper px-6 py-8">
              <p className="font-display text-2xl text-ink">{step.number}</p>
              <h3 className="mt-6 font-display text-lg leading-snug text-ink md:text-xl">{step.title}</h3>
              <p className="mt-4 text-sm leading-7 text-muted">{step.copy}</p>
            </article>
          ))}
        </div>
      </section>

      {testimonials.length > 0 ? (
        <section className="bg-stone py-20 lg:py-28">
          <div className="mx-auto max-w-6xl px-5 lg:px-8">
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Voces de quienes ya rentaron</p>
            <h2 className="mt-3 font-display text-3xl text-ink md:text-4xl">Testimonios</h2>
            <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {testimonials.map((item) => (
                <article key={`${item.name}-${item.comment}`} className="border border-line bg-paper px-6 py-7">
                  <p className="text-sm leading-7 text-muted">“{item.comment}”</p>
                  <p className="mt-6 font-display text-xl text-ink">{item.name}</p>
                  {item.profile ? <p className="mt-1 text-sm text-muted">{item.profile}</p> : null}
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section id="preguntas" className="scroll-mt-24 bg-stone py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Dudas frecuentes</p>
          <h2 className="mt-3 font-display text-3xl text-ink md:text-4xl">Preguntas frecuentes</h2>
          <div className="mt-10">
            <FaqAccordion items={siteConfig.faqs} />
          </div>
        </div>
      </section>
    </main>
  )
}
