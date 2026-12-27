import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary'
import { SiteDataProvider } from './context/SiteDataContext'
import { captureLeadAttribution } from './lib/leadAttribution'

captureLeadAttribution()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <SiteDataProvider>
        <App />
      </SiteDataProvider>
    </ErrorBoundary>
  </StrictMode>,
)
