import { useState, type FormEvent } from 'react'
import type { AxiosError } from 'axios'
import { Link, useNavigate } from 'react-router-dom'

import { useLogin, useRegister } from '../api/auth'
import { TextField } from '../components/TextField'

export function RegisterPage() {
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', password: '' })
  const register = useRegister()
  const login = useLogin()
  const navigate = useNavigate()

  const update = (key: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }))

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    register.mutate(form, {
      onSuccess: () =>
        login.mutate(
          { email: form.email, password: form.password },
          { onSuccess: () => navigate('/') },
        ),
    })
  }

  const fieldErrors = (register.error as AxiosError<Record<string, string[]>> | null)?.response?.data

  return (
    <div className="flex min-h-[calc(100vh-64px)]">
      {/* Left brand panel */}
      <div className="relative hidden overflow-hidden bg-stone-950 lg:flex lg:w-1/2">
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
            Empieza a comprar
            <br />
            hoy mismo.
          </h2>
          <p className="mt-4 text-stone-400">
            Crea tu cuenta gratis en segundos y accede a todo el catálogo.
          </p>

          <div className="mt-10 space-y-4">
            {[
              { icon: '✨', text: 'Registro 100% gratuito' },
              { icon: '🛒', text: 'Carrito sincronizado entre dispositivos' },
              { icon: '📬', text: 'Seguimiento de tus pedidos en tiempo real' },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3">
                <span className="text-xl">{item.icon}</span>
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

          <h1 className="text-2xl font-extrabold text-stone-900">Crear cuenta</h1>
          <p className="mt-1.5 text-sm text-stone-500">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="font-semibold text-amber-600 hover:text-amber-700">
              Inicia sesión
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <TextField
                label="Nombre"
                value={form.first_name}
                onChange={update('first_name')}
                placeholder="Juan"
                required
              />
              <TextField
                label="Apellido"
                value={form.last_name}
                onChange={update('last_name')}
                placeholder="Pérez"
                required
              />
            </div>
            <TextField
              label="Email"
              type="email"
              value={form.email}
              onChange={update('email')}
              placeholder="juan@email.com"
              required
            />
            <TextField
              label="Contraseña"
              type="password"
              value={form.password}
              onChange={update('password')}
              placeholder="Mínimo 8 caracteres"
              required
            />

            {fieldErrors && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                <ul className="space-y-1 text-sm text-red-700">
                  {Object.entries(fieldErrors).map(([field, messages]) => (
                    <li key={field}>{Array.isArray(messages) ? messages.join(' ') : String(messages)}</li>
                  ))}
                </ul>
              </div>
            )}

            <button
              type="submit"
              disabled={register.isPending || login.isPending}
              className="w-full rounded-xl bg-stone-950 py-3.5 font-semibold text-white shadow-sm transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-400"
            >
              {register.isPending || login.isPending ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Creando cuenta…
                </span>
              ) : 'Crear cuenta gratis'}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-stone-400">
            Al registrarte aceptas nuestros{' '}
            <span className="text-stone-500">términos y condiciones</span>
          </p>
        </div>
      </div>
    </div>
  )
}
