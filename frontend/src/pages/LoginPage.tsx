import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { useLogin } from '../api/auth'
import { TextField } from '../components/TextField'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const login = useLogin()
  const navigate = useNavigate()
  const location = useLocation() as { state?: { from?: { pathname?: string } } }
  const from = location.state?.from?.pathname ?? '/'

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    login.mutate({ email, password }, { onSuccess: () => navigate(from, { replace: true }) })
  }

  return (
    <div className="flex min-h-[calc(100vh-64px)]">
      {/* Left brand panel */}
      <div className="relative hidden overflow-hidden bg-stone-950 lg:flex lg:w-1/2">
        {/* Grid texture */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(to right,#ffffff 1px,transparent 1px),linear-gradient(to bottom,#ffffff 1px,transparent 1px)',
            backgroundSize: '50px 50px',
          }}
        />

        <div className="relative flex flex-col justify-center px-16 py-12">
          <Link to="/" className="mb-16 block select-none">
            <span className="text-xl font-extrabold tracking-tight text-white">
              TIENDA<span className="text-amber-400">PYME</span>
            </span>
          </Link>

          <h2 className="text-3xl font-extrabold leading-tight text-white">
            Bienvenido
            <br />
            de vuelta.
          </h2>
          <p className="mt-4 text-stone-400">
            Accede para ver tus pedidos y continuar comprando.
          </p>

          <div className="mt-10 space-y-4">
            {[
              {
                icon: <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>,
                text: 'Compra rápida con tu cuenta guardada',
              },
              {
                icon: <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3"/><rect x="9" y="11" width="14" height="10" rx="1"/><circle cx="12" cy="21" r="1"/><circle cx="20" cy="21" r="1"/></svg>,
                text: 'Historial completo de pedidos',
              },
              {
                icon: <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
                text: 'Datos y pagos 100% seguros',
              },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3">
                <span className="text-amber-400">{item.icon}</span>
                <span className="text-sm text-stone-400">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex flex-1 flex-col items-center justify-center bg-white px-6 py-16">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Link to="/" className="select-none">
              <span className="text-lg font-extrabold tracking-tight text-stone-900">
                TIENDA<span className="text-amber-500">PYME</span>
              </span>
            </Link>
          </div>

          <h1 className="text-2xl font-extrabold text-stone-900">Iniciar sesión</h1>
          <p className="mt-1.5 text-sm text-stone-500">
            ¿No tienes cuenta?{' '}
            <Link to="/registro" className="font-semibold text-amber-600 hover:text-amber-700">
              Regístrate gratis
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="tu@email.com"
              required
            />
            <TextField
              label="Contraseña"
              type="password"
              value={password}
              onChange={setPassword}
              placeholder="••••••••"
              required
            />

            {login.isError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                Email o contraseña incorrectos. Intenta de nuevo.
              </div>
            )}

            <button
              type="submit"
              disabled={login.isPending}
              className="w-full rounded-xl bg-stone-950 py-3.5 font-semibold text-white shadow-sm transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400"
            >
              {login.isPending ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Entrando…
                </span>
              ) : 'Entrar'}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-stone-400">
            Al ingresar aceptas nuestros{' '}
            <span className="text-stone-500">términos y condiciones</span>
          </p>
        </div>
      </div>
    </div>
  )
}
