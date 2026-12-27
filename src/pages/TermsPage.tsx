import { Link } from 'react-router-dom'
import { DocumentTitle } from '../components/DocumentTitle'
import { useSiteData } from '../context/useSiteData'
import { contactFromConfig } from '../data/contact'
import { sanitizeEmailAddress } from '../lib/safeUrl'

export function TermsPage() {
  const { siteConfig } = useSiteData()
  const contact = contactFromConfig(siteConfig)
  const email = sanitizeEmailAddress(siteConfig.email)

  return (
    <main className="mx-auto max-w-3xl px-5 pb-20 pt-28 lg:px-8">
      <DocumentTitle title={`Términos y condiciones | ${siteConfig.brandName}`} />
      <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Legal</p>
      <h1 className="mt-3 font-display text-4xl text-ink md:text-5xl">Términos y condiciones</h1>
      <p className="mt-5 text-sm leading-7 text-muted">
        Última actualización: 24 de diciembre de 2026. Al usar el sitio de {siteConfig.brandName}{' '}
        aceptas estas condiciones.
      </p>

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
          <Link to="/aviso-de-privacidad" className="text-ink underline underline-offset-4">
            Aviso de privacidad
          </Link>
          . Al enviar una solicitud confirmas que lo leíste y lo aceptas.
        </p>
      </section>

      <section className="mt-10 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">Contacto</h2>
        <p>
          Si tienes dudas sobre estas condiciones, escríbenos al {contact.phoneInternational} o por
          WhatsApp al {siteConfig.whatsapp}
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
    </main>
  )
}
