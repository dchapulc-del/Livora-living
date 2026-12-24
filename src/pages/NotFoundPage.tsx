import { Link } from 'react-router-dom'
import { DocumentTitle } from '../components/DocumentTitle'
import { useSiteData } from '../context/useSiteData'

export function NotFoundPage() {
  const { siteConfig } = useSiteData()
  return (
    <main className="mx-auto max-w-3xl px-5 pb-20 pt-32 text-center">
      <DocumentTitle title={`Página no encontrada | ${siteConfig.brandName}`} />
      <p className="text-[11px] uppercase tracking-[0.18em] text-muted">{siteConfig.brandName}</p>
      <h1 className="mt-3 font-display text-4xl text-ink">Esta página no existe</h1>
      <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted">
        El enlace puede haber cambiado o el hogar ya no está disponible. Puedes volver al catálogo o
        al inicio.
      </p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link to="/hogares" className="bg-ink px-5 py-3 text-sm text-paper">
          Ver hogares
        </Link>
        <Link to="/" className="border border-ink px-5 py-3 text-sm text-ink">
          Volver al inicio
        </Link>
      </div>
    </main>
  )
}
