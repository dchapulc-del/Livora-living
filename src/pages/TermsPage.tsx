import { DocumentTitle } from '../components/DocumentTitle'
import { LocaleLink } from '../components/LocaleLink'
import { useSiteData } from '../context/useSiteData'
import { contactFromConfig } from '../data/contact'
import { useLanguage } from '../i18n/useLanguage'
import { sanitizeEmailAddress } from '../lib/safeUrl'

export function TermsPage() {
  const { siteConfig } = useSiteData()
  const { locale, t } = useLanguage()
  const contact = contactFromConfig(siteConfig)
  const email = sanitizeEmailAddress(siteConfig.email)
  const english = locale === 'en'

  return (
    <main className="mx-auto max-w-3xl px-5 pb-20 pt-28 lg:px-8">
      <DocumentTitle title={`${t('terms')} | ${siteConfig.brandName}`} />
      <p className="text-[11px] uppercase tracking-[0.18em] text-muted">{t('legal')}</p>
      <h1 className="mt-3 font-display text-4xl text-ink md:text-5xl">{t('terms')}</h1>
      <p className="mt-5 text-sm leading-7 text-muted">
        {t('termsUpdated')} {siteConfig.brandName} {t('termsUpdatedEnd')}
      </p>

      {english ? (
        <EnglishTerms brand={siteConfig.brandName} phone={contact.phoneInternational} whatsapp={siteConfig.whatsapp} email={email} />
      ) : (
        <SpanishTerms brand={siteConfig.brandName} phone={contact.phoneInternational} whatsapp={siteConfig.whatsapp} email={email} />
      )}
    </main>
  )
}

function SpanishTerms({
  phone,
  whatsapp,
  email,
}: {
  brand: string
  phone: string
  whatsapp: string
  email: string
}) {
  return (
    <>
      <section className="mt-12 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">Uso del sitio</h2>
        <p>
          Este sitio muestra departamentos en Ciudad de México y permite solicitar una visita o
          información. El contenido es informativo. Enviar el formulario no reserva el inmueble ni
          crea un contrato de arrendamiento.
        </p>
      </section>

      <section className="mt-10 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">Disponibilidad</h2>
        <p>
          La disponibilidad de cada hogar está sujeta a confirmación. Un departamento puede rentarse,
          pausarse o cambiar de condiciones sin previo aviso. Te confirmamos si sigue disponible
          cuando agendes la visita.
        </p>
      </section>

      <section className="mt-10 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">Precios y promociones</h2>
        <p>
          Los precios publicados son mensuales, en pesos mexicanos, y pueden cambiar. Las promociones
          aplican solo durante su vigencia y según las condiciones indicadas en la ficha o en el
          contrato. El monto final, depósitos y pagos se confirman al formalizar el arrendamiento.
        </p>
      </section>

      <section className="mt-10 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">Requisitos y contrato</h2>
        <p>
          Los requisitos dependen de cada propiedad y del arrendador: en algunos casos se pide aval y
          en otros, póliza jurídica. El contrato estándar es de 12 meses, salvo que el propietario
          acepte un plazo distinto. La visita presencial ocurre antes de firmar.
        </p>
      </section>

      <section className="mt-10 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">Datos personales</h2>
        <p>
          El uso de tus datos se explica en el{' '}
          <LocaleLink to="/aviso-de-privacidad" className="text-ink underline underline-offset-4">
            Aviso de privacidad
          </LocaleLink>
          . Al enviar una solicitud confirmas que lo leíste y lo aceptas.
        </p>
      </section>

      <section className="mt-10 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">Contacto</h2>
        <p>
          Si tienes dudas sobre estas condiciones, escríbenos al {phone} o por
          WhatsApp al {whatsapp}
          {email ? (
            <>
              , o al correo{' '}
              <a href={`mailto:${email}`} className="text-ink underline underline-offset-4">
                {email}
              </a>
            </>
          ) : null}
          .
        </p>
      </section>
    </>
  )
}

function EnglishTerms({
  phone,
  whatsapp,
  email,
}: {
  brand: string
  phone: string
  whatsapp: string
  email: string
}) {
  return (
    <>
      <section className="mt-12 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">Use of the site</h2>
        <p>
          This site shows apartments in Mexico City and lets you request a visit or information. The
          content is informational. Sending the form does not reserve the property or create a lease.
        </p>
      </section>

      <section className="mt-10 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">Availability</h2>
        <p>
          Availability of each home is subject to confirmation. An apartment may be rented, paused, or
          change terms without prior notice. We confirm whether it is still available when you book a
          visit.
        </p>
      </section>

      <section className="mt-10 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">Prices and promotions</h2>
        <p>
          Published prices are monthly, in Mexican pesos, and may change. Promotions apply only during
          their validity and according to the conditions listed on the page or in the lease. The final
          amount, deposits, and payments are confirmed when the lease is formalized.
        </p>
      </section>

      <section className="mt-10 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">Requirements and lease</h2>
        <p>
          Requirements depend on each property and the landlord: some ask for a guarantor and others
          for a legal policy. The standard lease is 12 months, unless the owner accepts a different
          term. The in-person visit happens before signing.
        </p>
      </section>

      <section className="mt-10 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">Personal data</h2>
        <p>
          How we use your data is explained in the{' '}
          <LocaleLink to="/aviso-de-privacidad" className="text-ink underline underline-offset-4">
            Privacy notice
          </LocaleLink>
          . By sending a request you confirm that you read and accept it.
        </p>
      </section>

      <section className="mt-10 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">Contact</h2>
        <p>
          If you have questions about these terms, write to us at {phone} or on WhatsApp at {whatsapp}
          {email ? (
            <>
              , or by email at{' '}
              <a href={`mailto:${email}`} className="text-ink underline underline-offset-4">
                {email}
              </a>
            </>
          ) : null}
          .
        </p>
      </section>
    </>
  )
}
