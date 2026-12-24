import { useSearchParams } from 'react-router-dom'
import { ContactActions } from '../components/ContactActions'
import { DocumentTitle } from '../components/DocumentTitle'
import { InquiryForm } from '../components/InquiryForm'
import { useSiteData } from '../context/useSiteData'

export function InquiryPage() {
  const [params] = useSearchParams()
  const { siteConfig } = useSiteData()
  const colonia = params.get('colonia') ?? undefined

  return (
    <main className="mx-auto grid max-w-6xl gap-12 px-5 pb-20 pt-28 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
      <DocumentTitle title={`Agendar visita | ${siteConfig.brandName}`} />
      <div>
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Visitas presenciales</p>
        <h1 className="mt-3 font-display text-4xl text-ink md:text-5xl">Agenda tu visita</h1>
        <p className="mt-5 max-w-md text-sm leading-7 text-muted">
          Recorre el departamento antes de firmar. El contrato estándar es de 12 meses. Según el
          departamento y el arrendador, se solicita aval o póliza jurídica; {siteConfig.brandName} te guía
          con claridad desde el inicio. Te confirmamos horario por WhatsApp o correo.
        </p>
        <div className="mt-8 max-w-md">
          <ContactActions zone={colonia} tone="panel" />
        </div>
      </div>
      <InquiryForm defaultZone={colonia} showContact={false} />
    </main>
  )
}
