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
      <Link to="/" className="mt-8 inline-block text-sm underline underline-offset-4">
        Volver al inicio
      </Link>
    </main>
  )
}
