import { useEffect, useState } from 'react'
import { DocumentTitle } from '../components/DocumentTitle'
import { defaultSiteConfig, type SiteConfig } from '../data/site'
import type { ListingStatus } from '../data/listings'
import type { AnalyticsRange, AnalyticsSummary } from '../lib/analyticsEvents'
import {
  createAdminLead,
  createProperty,
  deleteLead,
  deleteProperty,
  draftToProperty,
  fetchAdminAnalytics,
  fetchAdminCatalog,
  fetchAdminLeads,
  fetchSession,
  logout,
  propertyToDraft,
  saveSettings,
  updateLeadFollowUp,
  updateLeadStatus,
  updateProperty,
} from './api'
import { AdminLayout, type AdminTab } from './AdminLayout'
import { AdminLogin } from './AdminLogin'
import { AnalyticsPanel } from './AnalyticsPanel'
import { LeadCreateModal } from './LeadCreateModal'
import { LeadsPanel } from './LeadsPanel'
import { PropertiesPanel } from './PropertiesPanel'
import { PropertyEditor } from './PropertyEditor'
import { SettingsPanel } from './SettingsPanel'
import type { AdminLead, AdminProperty, AdminSession, LeadStatus, ManualLeadDraft, PropertyDraft } from './types'

export function AdminApp() {
  const [session, setSession] = useState<AdminSession | null>(null)
  const [apiAvailable, setApiAvailable] = useState(true)
  const [tab, setTab] = useState<AdminTab>('propiedades')
  const [listings, setListings] = useState<AdminProperty[]>([])
  const [leads, setLeads] = useState<AdminLead[]>([])
  const [newLeadsCount, setNewLeadsCount] = useState(0)
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(defaultSiteConfig)
  const [analyticsRange, setAnalyticsRange] = useState<AnalyticsRange>('7d')
  const [analytics, setAnalytics] = useState<
    (AnalyticsSummary & {
      storageConfigured: boolean
      recordingEnabled: boolean
      redisConfigured: boolean
    }) | null
  >(null)
  const [analyticsLoading, setAnalyticsLoading] = useState(false)
  const [analyticsError, setAnalyticsError] = useState('')
  const [storageConfigured, setStorageConfigured] = useState(false)
  const [emailAlertsConfigured, setEmailAlertsConfigured] = useState(false)
  const [webhookAlertsConfigured, setWebhookAlertsConfigured] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editor, setEditor] = useState<PropertyDraft | null>(null)
  const [editing, setEditing] = useState<AdminProperty | undefined>()
  const [saving, setSaving] = useState(false)
  const [editorError, setEditorError] = useState('')
  const [settingsError, setSettingsError] = useState('')
  const [settingsSaved, setSettingsSaved] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<AdminProperty | null>(null)
  const [pendingLeadDelete, setPendingLeadDelete] = useState<AdminLead | null>(null)
  const [creatingLead, setCreatingLead] = useState(false)
  const [leadCreateError, setLeadCreateError] = useState('')
  const [leadCreatedNotice, setLeadCreatedNotice] = useState('')

  async function loadCatalog() {
    const catalog = await fetchAdminCatalog()
    setListings(catalog.listings)
    setSiteConfig(catalog.siteConfig)
    setStorageConfigured(catalog.storageConfigured)
    setEmailAlertsConfigured(catalog.emailAlertsConfigured)
  }

  async function loadLeads() {
    const data = await fetchAdminLeads()
    setLeads(data.leads)
    setNewLeadsCount(data.newCount)
    setStorageConfigured((current) => current || data.storageConfigured)
    setEmailAlertsConfigured(data.emailAlertsConfigured)
    setWebhookAlertsConfigured(data.webhookAlertsConfigured)
  }

  async function loadAnalytics(range: AnalyticsRange = analyticsRange) {
    setAnalyticsLoading(true)
    setAnalyticsError('')
    try {
      const data = await fetchAdminAnalytics(range)
      setAnalytics(data)
      setStorageConfigured((current) => current || data.storageConfigured)
    } catch (err) {
      setAnalyticsError(err instanceof Error ? err.message : 'No se pudo cargar la analítica.')
    } finally {
      setAnalyticsLoading(false)
    }
  }

  async function refreshSession() {
    try {
      const next = await fetchSession()
      setApiAvailable(true)
      setSession(next)
      if (next.authenticated) {
        await loadCatalog()
        try {
          await loadLeads()
        } catch {
          setLeads([])
          setNewLeadsCount(0)
        }
      }
    } catch {
      setApiAvailable(false)
      setSession({
        authenticated: false,
        email: null,
        storageConfigured: false,
        authConfigured: false,
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refreshSession()
  }, [])

  async function handleLogout() {
    await logout().catch(() => undefined)
    setSession((current) =>
      current
        ? { ...current, authenticated: false, email: null }
        : { authenticated: false, email: null, storageConfigured: false, authConfigured: false },
    )
    setListings([])
    setLeads([])
    setNewLeadsCount(0)
  }

  async function handleCreateLead(draft: ManualLeadDraft) {
    setSaving(true)
    setLeadCreateError('')
    setError('')
    try {
      const created = await createAdminLead({
        nombre: draft.nombre,
        telefono: draft.telefono,
        correo: draft.correo,
        listingSlug: draft.listingSlug,
        listingTitle: draft.listingTitle,
        source: draft.source,
        fechaMudanza: draft.fechaMudanza,
        status: draft.status,
        fechaSeguimiento: draft.fechaSeguimiento,
        notas: draft.notas,
      })
      setLeads(created.leads)
      setNewLeadsCount(created.newCount)
      setCreatingLead(false)
      setLeadCreatedNotice(`Lead de ${created.lead.nombre} guardado.`)
    } catch (err) {
      setLeadCreateError(err instanceof Error ? err.message : 'No se pudo guardar el lead.')
    } finally {
      setSaving(false)
    }
  }

  async function handleLeadStatusChange(lead: AdminLead, status: LeadStatus) {
    setError('')
    try {
      const updated = await updateLeadStatus(lead.id, status)
      setLeads(updated.leads)
      setNewLeadsCount(updated.newCount)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar el estatus de la solicitud.')
    }
  }

  async function handleLeadFollowUpSave(
    lead: AdminLead,
    payload: { notas: string; fechaSeguimiento: string },
  ) {
    setError('')
    try {
      const updated = await updateLeadFollowUp(lead.id, payload)
      setLeads(updated.leads)
      setNewLeadsCount(updated.newCount)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar el seguimiento.')
      throw err
    }
  }

  async function confirmLeadDelete() {
    if (!pendingLeadDelete) return
    setSaving(true)
    try {
      const updated = await deleteLead(pendingLeadDelete.id)
      setLeads(updated.leads)
      setNewLeadsCount(updated.newCount)
      setPendingLeadDelete(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo eliminar la solicitud.')
    } finally {
      setSaving(false)
    }
  }

  async function handleStatusChange(property: AdminProperty, status: ListingStatus) {
    setError('')
    try {
      const updated = await updateProperty({ ...property, status })
      setListings((current) => current.map((item) => (item.slug === updated.slug ? updated : item)))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar el estatus.')
    }
  }

  async function handleSaveProperty() {
    if (!editor) return
    if (!editor.title.trim()) {
      setEditorError('El título es obligatorio.')
      return
    }
    setSaving(true)
    setEditorError('')
    try {
      const payload = draftToProperty(editor, editing)
      if (editing) {
        await updateProperty({ ...payload, slug: editing.slug })
      } else {
        await createProperty(payload)
      }
      await loadCatalog()
      setEditor(null)
      setEditing(undefined)
    } catch (err) {
      setEditorError(err instanceof Error ? err.message : 'No se pudo guardar la propiedad.')
    } finally {
      setSaving(false)
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return
    setSaving(true)
    try {
      await deleteProperty(pendingDelete.slug)
      await loadCatalog()
      setPendingDelete(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo eliminar la propiedad.')
    } finally {
      setSaving(false)
    }
  }

  async function handleSaveSettings(next: SiteConfig) {
    setSaving(true)
    setSettingsError('')
    setSettingsSaved(false)
    try {
      const saved = await saveSettings(next)
      setSiteConfig(saved)
      setSettingsSaved(true)
    } catch (err) {
      setSettingsError(err instanceof Error ? err.message : 'No se pudo guardar la configuración.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-svh items-center justify-center bg-paper text-sm text-muted">
        Cargando panel…
      </main>
    )
  }

  if (!session?.authenticated) {
    return (
      <>
        <DocumentTitle title={`Acceso propietario | ${siteConfig.brandName}`} />
        <AdminLogin
          authConfigured={Boolean(session?.authConfigured)}
          apiAvailable={apiAvailable}
          brandName={siteConfig.brandName}
          onSuccess={() => {
            setLoading(true)
            void refreshSession()
          }}
        />
      </>
    )
  }

  return (
    <>
      <DocumentTitle title={`Administración | ${siteConfig.brandName}`} />
      <AdminLayout
        brandName={siteConfig.brandName}
        tab={tab}
        newLeadsCount={newLeadsCount}
        onTabChange={(next) => {
          setTab(next)
          if (next === 'leads') void loadLeads().catch(() => undefined)
          if (next === 'analitica') void loadAnalytics()
        }}
        onLogout={() => void handleLogout()}
      >
        {error ? <p className="px-5 pt-6 text-sm lg:px-10">{error}</p> : null}
        {tab === 'propiedades' ? (
          <PropertiesPanel
            listings={listings}
            siteConfig={siteConfig}
            storageConfigured={storageConfigured}
            onCreate={() => {
              setEditing(undefined)
              setEditor(propertyToDraft())
              setEditorError('')
            }}
            onEdit={(property) => {
              setEditing(property)
              setEditor(propertyToDraft(property))
              setEditorError('')
            }}
            onDelete={setPendingDelete}
            onStatusChange={(property, status) => void handleStatusChange(property, status)}
          />
        ) : tab === 'leads' ? (
          <LeadsPanel
            leads={leads}
            storageConfigured={storageConfigured}
            emailAlertsConfigured={emailAlertsConfigured}
            webhookAlertsConfigured={webhookAlertsConfigured}
            brandName={siteConfig.brandName}
            createdNotice={leadCreatedNotice}
            onCreate={() => {
              setLeadCreateError('')
              setLeadCreatedNotice('')
              setCreatingLead(true)
            }}
            onStatusChange={(lead, status) => void handleLeadStatusChange(lead, status)}
            onFollowUpSave={handleLeadFollowUpSave}
            onDelete={setPendingLeadDelete}
          />
        ) : tab === 'analitica' ? (
          <AnalyticsPanel
            summary={analytics}
            range={analyticsRange}
            loading={analyticsLoading}
            error={analyticsError}
            storageConfigured={analytics?.storageConfigured ?? storageConfigured}
            recordingEnabled={analytics?.recordingEnabled ?? false}
            redisConfigured={analytics?.redisConfigured ?? false}
            onRangeChange={(next) => {
              setAnalyticsRange(next)
              void loadAnalytics(next)
            }}
          />
        ) : (
          <SettingsPanel
            key={`${siteConfig.brandName}-${siteConfig.phone}-${siteConfig.heroHeadline}`}
            siteConfig={siteConfig}
            saving={saving}
            error={settingsError}
            saved={settingsSaved}
            emailAlertsConfigured={emailAlertsConfigured}
            onSave={(next) => void handleSaveSettings(next)}
          />
        )}
      </AdminLayout>

      {editor ? (
        <PropertyEditor
          draft={editor}
          saving={saving}
          error={editorError}
          onChange={setEditor}
          onClose={() => {
            setEditor(null)
            setEditing(undefined)
          }}
          onSave={() => void handleSaveProperty()}
        />
      ) : null}

      {creatingLead ? (
        <LeadCreateModal
          listings={listings}
          saving={saving}
          error={leadCreateError}
          onClose={() => {
            setCreatingLead(false)
            setLeadCreateError('')
          }}
          onSave={(draft) => void handleCreateLead(draft)}
        />
      ) : null}

      {pendingDelete ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-5">
          <div className="w-full max-w-md border border-line bg-paper px-6 py-6">
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Confirmar</p>
            <h2 className="mt-3 font-display text-2xl">¿Eliminar esta propiedad?</h2>
            <p className="mt-3 text-sm leading-7 text-muted">
              {pendingDelete.title} dejará de aparecer en el catálogo. Esta acción no se puede deshacer.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => void confirmDelete()}
                className="bg-ink px-4 py-2.5 text-sm text-paper"
              >
                Eliminar
              </button>
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="border border-line px-4 py-2.5 text-sm"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {pendingLeadDelete ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-5">
          <div className="w-full max-w-md border border-line bg-paper px-6 py-6">
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Confirmar</p>
            <h2 className="mt-3 font-display text-2xl">¿Eliminar esta solicitud?</h2>
            <p className="mt-3 text-sm leading-7 text-muted">
              La solicitud de {pendingLeadDelete.nombre} se eliminará del panel. Esta acción no se puede
              deshacer.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => void confirmLeadDelete()}
                className="bg-ink px-4 py-2.5 text-sm text-paper"
              >
                Eliminar
              </button>
              <button
                type="button"
                onClick={() => setPendingLeadDelete(null)}
                className="border border-line px-4 py-2.5 text-sm"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}
