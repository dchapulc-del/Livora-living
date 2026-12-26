import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Analytics } from './components/Analytics'
import { BrandTheme } from './components/BrandTheme'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { LeadAttribution } from './components/LeadAttribution'
import { ScrollManager } from './components/ScrollManager'
import { WhatsAppFloat } from './components/WhatsAppFloat'
import { AdminApp } from './admin/AdminApp'
import { CatalogPage } from './pages/CatalogPage'
import { DetailPage } from './pages/DetailPage'
import { HomePage } from './pages/HomePage'
import { InquiryPage } from './pages/InquiryPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PrivacyPage } from './pages/PrivacyPage'
import { TermsPage } from './pages/TermsPage'

function PublicShell() {
  return (
    <div className="flex min-h-svh flex-col bg-paper text-ink">
      <BrandTheme />
      <Analytics />
      <LeadAttribution />
      <Header />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/hogares" element={<CatalogPage />} />
          <Route path="/hogares/:slug" element={<DetailPage />} />
          <Route path="/agendar" element={<InquiryPage />} />
          <Route path="/aviso-de-privacidad" element={<PrivacyPage />} />
          <Route path="/terminos" element={<TermsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
      <Footer />
      <WhatsAppFloat />
    </div>
  )
}

function AppRoutes() {
  const location = useLocation()
  if (location.pathname === '/admin' || location.pathname.startsWith('/admin/')) {
    return <AdminApp />
  }
  return <PublicShell />
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
      <AppRoutes />
    </BrowserRouter>
  )
}
