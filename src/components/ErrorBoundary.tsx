import { Component, type ErrorInfo, type ReactNode } from 'react'

type ErrorBoundaryProps = {
  children: ReactNode
}

type ErrorBoundaryState = {
  hasError: boolean
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Error de interfaz', error, info.componentStack)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <main className="mx-auto flex min-h-svh max-w-lg flex-col items-center justify-center px-5 text-center">
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Sitio</p>
        <h1 className="mt-3 font-display text-3xl text-ink">No se pudo mostrar esta página</h1>
        <p className="mt-4 text-sm leading-7 text-muted">
          Recarga para continuar. Si el problema sigue, vuelve al inicio o al catálogo de hogares.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            className="bg-ink px-5 py-3 text-sm text-paper"
            onClick={() => window.location.reload()}
          >
            Recargar
          </button>
          <a href="/" className="border border-ink px-5 py-3 text-sm text-ink">
            Ir al inicio
          </a>
        </div>
      </main>
    )
  }
}
