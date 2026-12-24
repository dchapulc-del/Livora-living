import { useEffect, useState } from 'react'
import { DocumentTitle } from '../components/DocumentTitle'
import { defaultSiteConfig, type SiteConfig } from '../data/site'
import type { ListingStatus } from '../data/listings'
import {
  createProperty,
  deleteProperty,
  draftToProperty,
  fetchAdminCatalog,
  fetchSession,
  logout,
  propertyToDraft,
  saveSettings,
  updateProperty,
} from './api'
import { AdminLayout, type AdminTab } from './AdminLayout'
import { AdminLogin } from './AdminLogin'
import { PropertiesPanel } from './PropertiesPanel'
import { PropertyEditor } from './PropertyEditor'
import { SettingsPanel } from './SettingsPanel'
import type { AdminProperty, AdminSession, PropertyDraft } from './types'

export function AdminApp() {
  const [session, setSession] = useState<AdminSession | null>(null)
  const [apiAvailable, setApiAvailable] = useState(true)
  const [tab, setTab] = useState<AdminTab>('propiedades')
  const [listings, setListings] = useState<AdminProperty[]>([])
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(defaultSiteConfig)
  const [storageConfigured, setStorageConfigured] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editor, setEditor] = useState<PropertyDraft | null>(null)
  const [editing, setEditing] = useState<AdminProperty | undefined>()
  const [saving, setSaving] = useState(false)
  const [editorError, setEditorError] = useState('')
  const [settingsError, setSettingsError] = useState('')
  const [settingsSaved, setSettingsSaved] = useState(false)
  const [pendingDelete, setPendingDelete] = useState<AdminProperty | null>(null)

  async function loadCatalog() {
    const catalog = await fetchAdminCatalog()
    setListings(catalog.listings)
    setSiteConfig(catalog.siteConfig)
    setStorageConfigured(catalog.storageConfigured)
  }

  async function refreshSession() {
    try {
      const next = await fetchSession()
      setApiAvailable(true)
      setSession(next)
      if (next.authenticated) {
        await loadCatalog()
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
      <AdminLayout brandName={siteConfig.brandName} tab={tab} onTabChange={setTab} onLogout={() => void handleLogout()}>
        {error ? <p className="px-5 pt-6 text-sm lg:px-10">{error}</p> : null}
        {tab === 'propiedades' ? (
          <PropertiesPanel
            listings={listings}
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
        ) : (
          <SettingsPanel
            key={`${siteConfig.brandName}-${siteConfig.phone}-${siteConfig.heroHeadline}`}
            siteConfig={siteConfig}
            saving={saving}
            error={settingsError}
            saved={settingsSaved}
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
    </>
  )
}
