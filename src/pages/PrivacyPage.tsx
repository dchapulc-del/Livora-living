import { Link } from 'react-router-dom'
import { DocumentTitle } from '../components/DocumentTitle'
import { useSiteData } from '../context/useSiteData'
import { contactFromConfig } from '../data/contact'
import { sanitizeEmailAddress } from '../lib/safeUrl'

export function PrivacyPage() {
  const { siteConfig } = useSiteData()
  const contact = contactFromConfig(siteConfig)
  const email = sanitizeEmailAddress(siteConfig.email)

  return (
    <main className="mx-auto max-w-3xl px-5 pb-20 pt-28 lg:px-8">
      <DocumentTitle title={`Aviso de privacidad | ${siteConfig.brandName}`} />
      <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Legal</p>
      <h1 className="mt-3 font-display text-4xl text-ink md:text-5xl">Aviso de privacidad</h1>
      <p className="mt-5 text-sm leading-7 text-muted">
        Última actualización: 26 de diciembre de 2026. Este aviso se emite conforme a la Ley Federal de
        Protección de Datos Personales en Posesión de los Particulares (LFPDPPP).
      </p>

      <section className="mt-12 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">Responsable</h2>
        <p>
          {siteConfig.brandName} es responsable del tratamiento de los datos personales que nos
          compartes a través de este sitio, con atención en Ciudad de México. Puedes contactarnos al{' '}
          {contact.phoneInternational}, por WhatsApp al {siteConfig.whatsapp}
          {email ? (
            <>
              {' '}
              o al correo{' '}
              <a href={`mailto:${email}`} className="text-ink underline underline-offset-4">
                {email}
              </a>
            </>
          ) : (
            ', o por los mismos medios publicados en este sitio'
          )}
          .
        </p>
      </section>

      <section className="mt-10 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">Datos que recabamos</h2>
        <p>Cuando envías el formulario para agendar una visita o solicitar información, recabamos:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Nombre</li>
          <li>Correo electrónico</li>
          <li>Número de WhatsApp o teléfono</li>
          <li>Fecha estimada de mudanza</li>
          <li>Plazo de estancia deseado</li>
          <li>Mensaje opcional y la propiedad o página desde la que nos escribes</li>
          <li>
            El origen de tu visita, como la página de entrada, el sitio de referencia y los parámetros
            de campaña de la URL, para saber de dónde llegó tu solicitud
          </li>
        </ul>
        <p>
          El sitio también registra estadísticas anónimas de uso, como páginas visitadas, clics a
          WhatsApp, descargas de ficha y el origen de la visita. Esos eventos no piden tu nombre ni
          usan cookies de seguimiento propias.
        </p>
        <p>
          No solicitamos datos patrimoniales ni sensibles en este formulario. Si más adelante avanzas
          en el proceso de renta, el arrendador podrá pedir documentación de verificación según sus
          requisitos.
        </p>
      </section>

      <section className="mt-10 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">Para qué usamos tus datos</h2>
        <p>Usamos tus datos personales para finalidades necesarias del servicio:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Contactarte para agendar y confirmar visitas presenciales</li>
          <li>Dar seguimiento a tu interés de renta y a los siguientes pasos del proceso</li>
          <li>Aclarar disponibilidad, requisitos y condiciones del departamento que te interesa</li>
        </ul>
        <p>
          No usamos tus datos para venderlos ni para enviarte publicidad de terceros. Si en el futuro
          quisiéramos usarlos para una finalidad distinta, te lo informaremos y, cuando corresponda,
          pediremos tu consentimiento.
        </p>
      </section>

      <section className="mt-10 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">Transferencias</h2>
        <p>
          Podemos compartir tus datos con el arrendador o el equipo que atiende la propiedad, solo
          cuando sea necesario para coordinar la visita o el proceso de renta. También utilizamos
          proveedores de infraestructura para hospedar el sitio y resguardar las solicitudes. Esas
          transferencias se realizan para operar el servicio y no requieren tu consentimiento
          adicional, en los términos de la LFPDPPP.
        </p>
      </section>

      <section className="mt-10 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">Derechos ARCO</h2>
        <p>
          Tienes derecho a Acceder, Rectificar y Cancelar tus datos personales, así como a Oponerte
          a su tratamiento o revocar el consentimiento que nos hayas otorgado. Para ejercer estos
          derechos, envíanos una solicitud con tu nombre, el medio para responderte y la descripción
          clara de lo que pides, al teléfono {contact.phoneInternational}, por WhatsApp al{' '}
          {siteConfig.whatsapp}
          {email ? ` o al correo ${email}` : ''}. Te responderemos en los plazos que marca la ley.
        </p>
      </section>

      <section className="mt-10 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">Conservación y seguridad</h2>
        <p>
          Conservamos tus datos mientras sean necesarios para atender tu solicitud y el seguimiento
          de renta, o durante el tiempo que exija una obligación legal. Las solicitudes se guardan
          cifradas en el servidor. Ninguna transmisión por internet es completamente infalible, pero
          aplicamos medidas razonables para proteger tu información.
        </p>
      </section>

      <section className="mt-10 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">Cambios a este aviso</h2>
        <p>
          Si actualizamos este aviso, publicaremos la nueva versión en esta misma página. Te
          recomendamos revisarla cuando vuelvas a enviar una solicitud.
        </p>
        <p>
          Consulta también los{' '}
          <Link to="/terminos" className="text-ink underline underline-offset-4">
            Términos y condiciones
          </Link>
          .
        </p>
      </section>
    </main>
  )
}
