import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DocumentTitle } from '../components/DocumentTitle'
import { FaqAccordion } from '../components/FaqAccordion'
import { ListingCard } from '../components/ListingCard'
import { LocaleLink } from '../components/LocaleLink'
import { SafeImage } from '../components/SafeImage'
import { SearchBar } from '../components/SearchBar'
import { useSiteData } from '../context/useSiteData'
import { useLanguage } from '../i18n/useLanguage'
import { localizeListing } from '../i18n/listingCopy'
import {
  isRetiredColonia,
  localizeColonia,
  localizeFaq,
  localizeTestimonial,
  localizedSteps,
  publicHeroHeadline,
  publicHeroSubtitle,
} from '../i18n/siteCopy'
import { useLocalePath } from '../i18n/useLocalePath'
import { catalogPath, emptyFilters, type CatalogFilters } from '../lib/filters'

export function HomePage() {
  const navigate = useNavigate()
  const localePath = useLocalePath()
  const { locale, t } = useLanguage()
  const { listings, siteConfig } = useSiteData()
  const [filters, setFilters] = useState<CatalogFilters>(emptyFilters)
  const featured = listings.filter((listing) => listing.featured).map((listing) => localizeListing(listing, locale))
  const colonias = siteConfig.colonias
    .filter((colonia) => colonia.enabled && !isRetiredColonia(colonia))
    .map((colonia) => localizeColonia(colonia, locale))
  const testimonials = siteConfig.testimonials.map((item) => localizeTestimonial(item, locale))
  const faqs = siteConfig.faqs.map((item) => localizeFaq(item, locale))
  const steps = localizedSteps(locale)
  const benefits = useMemo(
    () => [
      { title: t('whyFreeTitle'), copy: t('whyFreeCopy') },
      { title: t('whyWhatsappTitle'), copy: t('whyWhatsappCopy') },
      { title: t('whyBilingualTitle'), copy: t('whyBilingualCopy') },
      { title: t('whyVisitsTitle'), copy: t('whyVisitsCopy') },
      { title: t('whySearchTitle'), copy: t('whySearchCopy') },
    ],
    [t],
  )

  return (
    <main>
      <DocumentTitle title={`${siteConfig.brandName} | ${publicHeroHeadline(siteConfig, locale)}`} />
      <section className="relative overflow-hidden">
        <SafeImage
          src={siteConfig.heroImage}
          alt={t('heroAlt')}
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(17,17,17,0.46)_0%,rgba(17,17,17,0.4)_34%,rgba(17,17,17,0.8)_100%)]" />
        <div className="relative mx-auto flex max-w-6xl flex-col justify-center px-5 pb-12 pt-28 sm:pt-32 sm:pb-16 lg:min-h-[640px] lg:px-8 lg:pt-36 lg:pb-16">
          <h1 className="max-w-[21.5rem] text-balance font-display text-[2rem] leading-[1.12] text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.55),0_4px_22px_rgba(0,0,0,0.45)] sm:max-w-2xl sm:text-[2.75rem] sm:leading-[1.08] md:max-w-3xl md:text-5xl md:leading-[1.06] lg:text-[3.5rem]">
            {publicHeroHeadline(siteConfig, locale)}
          </h1>
          <p className="mt-5 max-w-2xl text-pretty text-[0.98rem] font-medium leading-snug text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.75),0_2px_14px_rgba(0,0,0,0.55)] sm:mt-6 sm:text-base md:mt-7 md:text-lg md:leading-normal">
            {publicHeroSubtitle(siteConfig, locale)}
          </p>
          <ul className="mt-5 flex max-w-3xl flex-wrap gap-2">
            {[t('heroChipFree'), t('heroChipWhatsapp'), t('heroChipBilingual'), t('heroChipVisits')].map((chip) => (
              <li
                key={chip}
                className="border border-white/30 bg-black/25 px-3 py-1.5 text-xs tracking-[0.04em] text-white"
              >
                {chip}
              </li>
            ))}
          </ul>
          <div className="mt-8 sm:mt-10">
            <SearchBar
              tone="hero"
              filters={filters}
              onChange={setFilters}
              onSubmit={() => navigate(localePath(catalogPath(filters)))}
            />
          </div>
        </div>
      </section>

      <section id="por-que-livora" className="scroll-mt-24 bg-stone py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-5 lg:px-8">
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">{t('whyEyebrow')}</p>
          <h2 className="mt-3 font-display text-3xl text-ink md:text-4xl">{t('whyTitle')}</h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">{t('whyIntro')}</p>
          <div className="mt-12 grid gap-px bg-line md:grid-cols-2 xl:grid-cols-5">
            {benefits.map((benefit) => (
              <article key={benefit.title} className="bg-paper px-6 py-8">
                <h3 className="font-display text-lg leading-snug text-ink md:text-xl">{benefit.title}</h3>
                <p className="mt-4 text-sm leading-7 text-muted">{benefit.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 lg:px-8 lg:py-28">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">
              {t('featuredEyebrow')} {siteConfig.brandName}
            </p>
            <h2 className="mt-3 font-display text-3xl text-ink md:text-4xl">{t('featuredTitle')}</h2>
          </div>
          <LocaleLink to="/hogares" className="text-sm text-ink underline decoration-line underline-offset-4">
            {t('viewAllHomes')}
          </LocaleLink>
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
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">{t('coloniasEyebrow')}</p>
            <h2 className="mt-3 max-w-xl font-display text-3xl text-ink md:text-4xl">
              {t('coloniasTitle')}
            </h2>
            <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {colonias.map((colonia) => (
                <LocaleLink key={colonia.id} to={colonia.href} className="group block bg-paper">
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
                </LocaleLink>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section id="como-funciona" className="scroll-mt-24 mx-auto max-w-6xl px-5 py-20 lg:px-8 lg:py-28">
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted">{t('processEyebrow')}</p>
        <h2 className="mt-3 font-display text-3xl text-ink md:text-4xl">{t('processTitle')}</h2>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">{t('processIntro')}</p>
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
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">{t('testimonialsEyebrow')}</p>
            <h2 className="mt-3 font-display text-3xl text-ink md:text-4xl">{t('testimonialsTitle')}</h2>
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
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">{t('faqEyebrow')}</p>
          <h2 className="mt-3 font-display text-3xl text-ink md:text-4xl">{t('faqTitle')}</h2>
          <div className="mt-10">
            <FaqAccordion items={faqs} />
          </div>
        </div>
      </section>
    </main>
  )
}
