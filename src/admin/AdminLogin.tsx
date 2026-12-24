import { useState, type FormEvent } from 'react'
import { login } from './api'

type AdminLoginProps = {
  authConfigured: boolean
  apiAvailable: boolean
  brandName: string
  onSuccess: () => void
}

export function AdminLogin({ authConfigured, apiAvailable, brandName, onSuccess }: AdminLoginProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      onSuccess()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-paper px-5 py-16 text-ink">
      <div className="w-full max-w-md">
        <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Panel privado</p>
        <h1 className="mt-3 font-display text-4xl leading-tight">{brandName}</h1>
        <p className="mt-4 text-sm leading-7 text-muted">
          Acceso exclusivo para el propietario. Administra propiedades, fotos y los datos del sitio.
        </p>

        {!apiAvailable ? (
          <div className="mt-8 border border-line bg-white px-5 py-5 text-sm leading-7 text-muted">
            No se pudo conectar con el servidor del panel. En Vercel, las rutas <span className="text-ink">/api</span> deben
            estar publicadas junto con el sitio.
          </div>
        ) : null}

        {apiAvailable && !authConfigured ? (
          <div className="mt-8 border border-line bg-white px-5 py-5 text-sm leading-7 text-muted">
            Todavía falta configurar el acceso. En Vercel define <span className="text-ink">ADMIN_EMAIL</span> y{' '}
            <span className="text-ink">ADMIN_PASSWORD_HASH</span> para habilitar el inicio de sesión.
          </div>
        ) : null}

        <form className="mt-8 border border-line bg-white px-6 py-8" onSubmit={handleSubmit}>
          <label className="block">
            <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">Correo</span>
            <input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full border border-line bg-paper px-3 py-3 text-sm outline-none focus:border-ink"
            />
          </label>
          <label className="mt-5 block">
            <span className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-muted">Contraseña</span>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full border border-line bg-paper px-3 py-3 text-sm outline-none focus:border-ink"
            />
          </label>
          {error ? <p className="mt-4 text-sm text-ink">{error}</p> : null}
          <button
            type="submit"
            disabled={loading || !authConfigured || !apiAvailable}
            className="mt-6 w-full bg-ink px-5 py-3 text-sm text-paper disabled:opacity-50"
          >
            {loading ? 'Entrando…' : 'Entrar al panel'}
          </button>
        </form>
      </div>
    </main>
  )
}
