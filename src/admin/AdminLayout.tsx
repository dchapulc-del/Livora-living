import { useState, type ReactNode } from 'react'

export type AdminTab = 'propiedades' | 'leads' | 'analitica' | 'marca'

type AdminLayoutProps = {
  brandName: string
  tab: AdminTab
  newLeadsCount?: number
  onTabChange: (tab: AdminTab) => void
  onLogout: () => void
  children: ReactNode
}

const tabs: Array<{ id: AdminTab; label: string }> = [
  { id: 'propiedades', label: 'Propiedades' },
  { id: 'leads', label: 'Leads' },
  { id: 'analitica', label: 'Analítica' },
  { id: 'marca', label: 'Marca y Sitio' },
]

export function AdminLayout({
  brandName,
  tab,
  newLeadsCount = 0,
  onTabChange,
  onLogout,
  children,
}: AdminLayoutProps) {
  const [open, setOpen] = useState(false)

  function selectTab(next: AdminTab) {
    onTabChange(next)
    setOpen(false)
  }

  return (
    <div className="min-h-svh bg-paper text-ink lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="border-b border-line bg-paper lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between px-5 py-5 lg:block lg:px-7 lg:py-8">
          <div>
            <p className="font-display text-[1.45rem] leading-none tracking-tight">{brandName}</p>
            <p className="mt-2 text-[11px] uppercase tracking-[0.18em] text-muted">Administración</p>
          </div>
          <button
            type="button"
            className="border border-line px-3 py-2 text-sm lg:hidden"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            Menú
          </button>
        </div>

        <div className={`${open ? 'block' : 'hidden'} border-t border-line px-5 py-5 lg:flex lg:flex-1 lg:flex-col lg:border-t-0 lg:px-7 lg:py-0`}>
          <nav className="flex flex-col gap-1">
            {tabs.map((item) => {
              const active = tab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  className={`border-l px-4 py-3 text-left text-sm ${
                    active ? 'border-ink bg-stone text-ink' : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  <span className="flex items-center justify-between gap-3">
                    <span>{item.label}</span>
                    {item.id === 'leads' && newLeadsCount > 0 ? (
                      <span className="border border-ink px-2 py-0.5 text-[11px] tracking-[0.08em]">
                        {newLeadsCount}
                      </span>
                    ) : null}
                  </span>
                </button>
              )
            })}
          </nav>

          <div className="mt-8 flex flex-col gap-3 border-t border-line pt-6 lg:mt-auto lg:mb-8">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="text-sm text-muted hover:text-ink"
            >
              Ver sitio en vivo
            </a>
            <button type="button" onClick={onLogout} className="text-left text-sm text-muted hover:text-ink">
              Cerrar sesión
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0">{children}</div>
    </div>
  )
}
