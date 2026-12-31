import { DocumentTitle } from '../components/DocumentTitle'
import { LocaleLink } from '../components/LocaleLink'
import { useSiteData } from '../context/useSiteData'
import { contactFromConfig } from '../data/contact'
import { useLanguage } from '../i18n/useLanguage'
import { sanitizeEmailAddress } from '../lib/safeUrl'

export function PrivacyPage() {
  const { siteConfig } = useSiteData()
  const { locale, t } = useLanguage()
  const contact = contactFromConfig(siteConfig)
  const email = sanitizeEmailAddress(siteConfig.email)
  const english = locale === 'en'

  return (
    <main className="mx-auto max-w-3xl px-5 pb-20 pt-28 lg:px-8">
      <DocumentTitle title={`${t('privacyNotice')} | ${siteConfig.brandName}`} />
      <p className="text-[11px] uppercase tracking-[0.18em] text-muted">{t('legal')}</p>
      <h1 className="mt-3 font-display text-4xl text-ink md:text-5xl">{t('privacyNotice')}</h1>
      <p className="mt-5 text-sm leading-7 text-muted">{t('privacyUpdated')}</p>

      {english ? (
        <EnglishPrivacy brand={siteConfig.brandName} phone={contact.phoneInternational} whatsapp={siteConfig.whatsapp} email={email} />
      ) : (
        <SpanishPrivacy brand={siteConfig.brandName} phone={contact.phoneInternational} whatsapp={siteConfig.whatsapp} email={email} />
      )}
    </main>
  )
}

function SpanishPrivacy({
  brand,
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
        <h2 className="font-display text-2xl text-ink">Responsable</h2>
        <p>
          {brand} es responsable del tratamiento de los datos personales que nos
          compartes a través de este sitio, con atención en Ciudad de México. Puedes contactarnos al{' '}
          {phone}, por WhatsApp al {whatsapp}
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
          clara de lo que pides, al teléfono {phone}, por WhatsApp al {whatsapp}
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
          <LocaleLink to="/terminos" className="text-ink underline underline-offset-4">
            Términos y condiciones
          </LocaleLink>
          .
        </p>
      </section>
    </>
  )
}

function EnglishPrivacy({
  brand,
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
        <h2 className="font-display text-2xl text-ink">Controller</h2>
        <p>
          {brand} is responsible for the personal data you share through this site, with service in
          Mexico City. You can contact us at {phone}, on WhatsApp at {whatsapp}
          {email ? (
            <>
              {' '}
              or by email at{' '}
              <a href={`mailto:${email}`} className="text-ink underline underline-offset-4">
                {email}
              </a>
            </>
          ) : (
            ', or through the same channels published on this site'
          )}
          .
        </p>
      </section>

      <section className="mt-10 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">Data we collect</h2>
        <p>When you send the form to book a visit or request information, we collect:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Name</li>
          <li>Email address</li>
          <li>WhatsApp or phone number</li>
          <li>Estimated move-in date</li>
          <li>Preferred stay</li>
          <li>Optional message and the property or page you wrote from</li>
          <li>
            The origin of your visit, such as the landing page, referring site, and campaign
            parameters in the URL, so we know where your request came from
          </li>
        </ul>
        <p>
          The site also records anonymous usage statistics, such as pages visited, WhatsApp clicks,
          listing downloads, and visit origin. Those events do not ask for your name or use our own
          tracking cookies.
        </p>
        <p>
          We do not ask for financial or sensitive data in this form. If you later move forward in
          the rental process, the landlord may request screening documents according to their
          requirements.
        </p>
      </section>

      <section className="mt-10 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">How we use your data</h2>
        <p>We use your personal data for purposes required to provide the service:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Contact you to book and confirm in-person visits</li>
          <li>Follow up on your rental interest and the next steps</li>
          <li>Clarify availability, requirements, and terms for the apartment you are interested in</li>
        </ul>
        <p>
          We do not sell your data or use it to send third-party advertising. If we ever want to use
          it for a different purpose, we will tell you and, when required, ask for your consent.
        </p>
      </section>

      <section className="mt-10 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">Transfers</h2>
        <p>
          We may share your data with the landlord or the team that manages the property, only when
          needed to coordinate the visit or the rental process. We also use infrastructure providers
          to host the site and store requests. Those transfers are made to operate the service and do
          not require additional consent, under the LFPDPPP.
        </p>
      </section>

      <section className="mt-10 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">ARCO rights</h2>
        <p>
          You have the right to Access, Rectify, and Cancel your personal data, as well as to Object
          to its processing or revoke the consent you have given. To exercise these rights, send us a
          request with your name, a way to reply, and a clear description of what you are asking, by
          phone at {phone}, on WhatsApp at {whatsapp}
          {email ? ` or by email at ${email}` : ''}. We will reply within the time frames set by law.
        </p>
      </section>

      <section className="mt-10 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">Retention and security</h2>
        <p>
          We keep your data for as long as needed to handle your request and rental follow-up, or for
          as long as a legal obligation requires. Requests are stored encrypted on the server. No
          internet transmission is completely foolproof, but we apply reasonable measures to protect
          your information.
        </p>
      </section>

      <section className="mt-10 space-y-4 text-sm leading-7 text-muted">
        <h2 className="font-display text-2xl text-ink">Changes to this notice</h2>
        <p>
          If we update this notice, we will publish the new version on this same page. We recommend
          reviewing it when you send another request.
        </p>
        <p>
          See also the{' '}
          <LocaleLink to="/terminos" className="text-ink underline underline-offset-4">
            Terms and conditions
          </LocaleLink>
          .
        </p>
      </section>
    </>
  )
}
