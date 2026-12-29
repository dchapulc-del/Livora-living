import { useMemo } from 'react'
import type { AnalyticsRange, AnalyticsSummary } from '../lib/analyticsEvents'

type AnalyticsPanelProps = {
  summary: AnalyticsSummary | null
  range: AnalyticsRange
  loading: boolean
  error: string
  storageConfigured: boolean
  recordingEnabled: boolean
  redisConfigured: boolean
  onRangeChange: (range: AnalyticsRange) => void
}

const RANGES: Array<{ id: AnalyticsRange; label: string }> = [
  { id: 'today', label: 'Hoy' },
  { id: '7d', label: 'Últimos 7 días' },
  { id: '30d', label: 'Últimos 30 días' },
]

function formatCount(value: number): string {
  return new Intl.NumberFormat('es-MX').format(value)
}

function formatRate(value: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'percent',
    maximumFractionDigits: 1,
  }).format(value)
}

function formatDay(value: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  const [year, month, day] = value.split('-').map(Number)
  return new Intl.DateTimeFormat('es-MX', {
    timeZone: 'UTC',
    dateStyle: 'medium',
  }).format(new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1)))
}

export function AnalyticsPanel({
  summary,
  range,
  loading,
  error,
  storageConfigured,
  recordingEnabled,
  redisConfigured,
  onRangeChange,
}: AnalyticsPanelProps) {
  const empty = useMemo(() => {
    if (!summary) return true
    return (
      summary.visits === 0 &&
      summary.whatsappClicks === 0 &&
      summary.pdfDownloads === 0 &&
      summary.leads === 0
    )
  }, [summary])

  return (
    <main className="px-5 py-8 lg:px-10 lg:py-10">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Tráfico y conversión</p>
          <h1 className="mt-3 font-display text-3xl md:text-4xl">Analítica</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {RANGES.map((item) => {
            const active = range === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onRangeChange(item.id)}
                className={`px-4 py-2.5 text-sm ${active ? 'bg-ink text-paper' : 'border border-line text-ink'}`}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      </div>

      <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">
        Visitas, clics a WhatsApp y descargas de ficha del sitio público. Los días se cortan en horario
        de Ciudad de México.
        {summary?.startDay && summary.endDay
          ? ` Periodo: ${formatDay(summary.startDay)}${summary.startDay === summary.endDay ? '' : ` – ${formatDay(summary.endDay)}`}.`
          : ''}
      </p>

      {!redisConfigured && !recordingEnabled ? (
        <p className="mt-6 border border-line bg-white px-4 py-3 text-sm leading-7 text-muted">
          Para volver a registrar visitas, clics a WhatsApp y descargas de ficha, conecta Upstash Redis
          en Vercel con el plan gratis. Mientras tanto este panel muestra el historial ya guardado y el
          conteo de leads. Los leads, el catálogo y el resto de /admin siguen igual.
        </p>
      ) : null}

      {!storageConfigured && recordingEnabled ? (
        <p className="mt-6 border border-line bg-white px-4 py-3 text-sm text-muted">
          El almacenamiento de analítica aún no está disponible.
        </p>
      ) : null}

      {error ? <p className="mt-6 text-sm">{error}</p> : null}

      {loading ? (
        <p className="mt-8 text-sm text-muted">Cargando analítica…</p>
      ) : (
        <>
          <div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2 xl:grid-cols-4">
            <Summary label="Visitas" value={formatCount(summary?.visits ?? 0)} />
            <Summary
              label="Clics a WhatsApp"
              value={formatCount(summary?.whatsappClicks ?? 0)}
              note={
                (summary?.visits ?? 0) > 0
                  ? `${formatRate(summary?.whatsappRate ?? 0)} de las visitas`
                  : 'Sin visitas en este periodo'
              }
            />
            <Summary label="Descargas de ficha" value={formatCount(summary?.pdfDownloads ?? 0)} />
            <Summary label="Leads registrados" value={formatCount(summary?.leads ?? 0)} />
          </div>

          <p className="mt-4 text-sm text-muted">
            Embudo: {formatCount(summary?.visits ?? 0)} visitas → {formatCount(summary?.whatsappClicks ?? 0)}{' '}
            WhatsApp → {formatCount(summary?.leads ?? 0)} leads
          </p>

          {empty ? (
            <p className="mt-8 border border-line bg-white px-5 py-12 text-center text-sm text-muted">
              {recordingEnabled
                ? 'Aún no hay eventos registrados en este periodo. Cuando alguien visite el sitio, escriba por WhatsApp o descargue una ficha, lo verás aquí.'
                : 'Aún no hay eventos nuevos en este periodo. Conecta Upstash Redis para registrar visitas. El conteo de leads sí se actualiza con las solicitudes guardadas.'}
            </p>
          ) : (
            <>
              <section className="mt-10">
                <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Inventario</p>
                <h2 className="mt-2 font-display text-2xl">Propiedades más vistas</h2>
                <div className="mt-5 overflow-x-auto border border-line bg-white">
                  {(summary?.properties.length ?? 0) === 0 ? (
                    <p className="px-5 py-10 text-center text-sm text-muted">
                      Todavía no hay visitas a fichas de propiedades.
                    </p>
                  ) : (
                    <table className="min-w-full text-left text-sm">
                      <thead className="border-b border-line text-[11px] uppercase tracking-[0.16em] text-muted">
                        <tr>
                          <th className="px-5 py-3 font-medium">Propiedad</th>
                          <th className="px-5 py-3 font-medium">Vistas</th>
                          <th className="px-5 py-3 font-medium">WhatsApp</th>
                          <th className="px-5 py-3 font-medium">PDF</th>
                        </tr>
                      </thead>
                      <tbody>
                        {summary?.properties.map((row) => (
                          <tr key={row.slug || row.title} className="border-b border-line last:border-b-0">
                            <td className="px-5 py-3 text-ink">{row.title}</td>
                            <td className="px-5 py-3">{formatCount(row.views)}</td>
                            <td className="px-5 py-3">{formatCount(row.whatsappClicks)}</td>
                            <td className="px-5 py-3">{formatCount(row.pdfDownloads)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </section>

              <section className="mt-10">
                <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Adquisición</p>
                <h2 className="mt-2 font-display text-2xl">Origen del tráfico</h2>
                <div className="mt-5 overflow-x-auto border border-line bg-white">
                  {(summary?.sources.length ?? 0) === 0 ? (
                    <p className="px-5 py-10 text-center text-sm text-muted">
                      Aún no hay orígenes de tráfico en este periodo.
                    </p>
                  ) : (
                    <table className="min-w-full text-left text-sm">
                      <thead className="border-b border-line text-[11px] uppercase tracking-[0.16em] text-muted">
                        <tr>
                          <th className="px-5 py-3 font-medium">Origen</th>
                          <th className="px-5 py-3 font-medium">Visitas</th>
                          <th className="px-5 py-3 font-medium">WhatsApp</th>
                        </tr>
                      </thead>
                      <tbody>
                        {summary?.sources.map((row) => (
                          <tr key={row.label} className="border-b border-line last:border-b-0">
                            <td className="px-5 py-3 text-ink">{row.label}</td>
                            <td className="px-5 py-3">{formatCount(row.visits)}</td>
                            <td className="px-5 py-3">{formatCount(row.whatsappClicks)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                {(summary?.campaigns.length ?? 0) > 0 ? (
                  <div className="mt-6 overflow-x-auto border border-line bg-white">
                    <p className="border-b border-line px-5 py-3 text-[11px] uppercase tracking-[0.16em] text-muted">
                      Campañas UTM
                    </p>
                    <table className="min-w-full text-left text-sm">
                      <thead className="border-b border-line text-[11px] uppercase tracking-[0.16em] text-muted">
                        <tr>
                          <th className="px-5 py-3 font-medium">Campaña</th>
                          <th className="px-5 py-3 font-medium">Origen</th>
                          <th className="px-5 py-3 font-medium">Visitas</th>
                          <th className="px-5 py-3 font-medium">WhatsApp</th>
                        </tr>
                      </thead>
                      <tbody>
                        {summary?.campaigns.map((row) => (
                          <tr
                            key={`${row.campaign}-${row.source}`}
                            className="border-b border-line last:border-b-0"
                          >
                            <td className="px-5 py-3 text-ink">{row.campaign}</td>
                            <td className="px-5 py-3">{row.source}</td>
                            <td className="px-5 py-3">{formatCount(row.visits)}</td>
                            <td className="px-5 py-3">{formatCount(row.whatsappClicks)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}
              </section>
            </>
          )}
        </>
      )}
    </main>
  )
}

function Summary({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="bg-paper px-5 py-5">
      <p className="text-[11px] uppercase tracking-[0.16em] text-muted">{label}</p>
      <p className="mt-2 font-display text-3xl leading-none">{value}</p>
      {note ? <p className="mt-2 text-xs text-muted">{note}</p> : null}
    </div>
  )
}
