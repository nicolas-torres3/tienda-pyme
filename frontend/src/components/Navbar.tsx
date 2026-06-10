import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { performLogout } from '../api/auth'
import { useCart } from '../hooks/useCart'
import { useAuthStore } from '../store/auth'

export function Navbar() {
  const user = useAuthStore((s) => s.user)
  const { count } = useCart()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = async () => {
    await performLogout()
    navigate('/')
  }

  const close = () => setMobileOpen(false)

  const initials = user
    ? (user.first_name?.[0] ?? user.email[0]).toUpperCase()
    : null

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link to="/" className="shrink-0 select-none" onClick={close}>
          <span className="text-lg font-extrabold tracking-tight text-stone-900">
            TIENDA<span className="text-amber-500">PYME</span>
          </span>
        </Link>

        {/* Center nav — desktop */}
        <nav className="hidden flex-1 items-center gap-1 md:flex">
          <Link
            to="/productos"
            className="group relative rounded-lg px-3 py-2 text-sm font-medium text-stone-600 transition-colors hover:text-stone-900"
          >
            Tienda
            <span className="absolute bottom-1 left-3 right-3 h-0.5 origin-left scale-x-0 rounded-full bg-amber-500 transition-transform duration-200 group-hover:scale-x-100" />
          </Link>
          {user?.is_staff && (
            <Link
              to="/admin"
              className="rounded-lg px-3 py-2 text-sm font-medium text-amber-600 transition-colors hover:text-amber-700"
            >
              Admin
            </Link>
          )}
        </nav>

        {/* Right */}
        <div className="ml-auto flex items-center gap-1">
          {/* Cart */}
          <Link
            to="/carrito"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900"
            aria-label="Carrito"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 0 1-8 0"/>
            </svg>
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
                {count > 9 ? '9+' : count}
              </span>
            )}
          </Link>

          {/* User — desktop */}
          {user ? (
            <div className="hidden items-center md:flex">
              <Link
                to="/cuenta"
                className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-stone-900 text-xs font-bold text-white">
                  {initials}
                </div>
                <span className="hidden sm:inline">{user.first_name || 'Mi cuenta'}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-stone-400 transition-colors hover:bg-red-50 hover:text-red-500"
                aria-label="Cerrar sesión"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                  <polyline points="16 17 21 12 16 7"/>
                  <line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
              </button>
            </div>
          ) : (
            <div className="ml-1 hidden items-center gap-1.5 md:flex">
              <Link
                to="/login"
                className="rounded-xl px-3 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900"
              >
                Ingresar
              </Link>
              <Link
                to="/registro"
                className="rounded-xl bg-stone-950 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-stone-800"
              >
                Registro
              </Link>
            </div>
          )}

          {/* Hamburger — mobile */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-stone-600 transition hover:bg-stone-100 md:hidden"
            aria-label="Menú"
          >
            {mobileOpen ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <div className="border-t border-stone-100 bg-white shadow-lg md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-0.5 px-4 py-3">
            <Link
              to="/productos"
              onClick={close}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="text-stone-400">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                <line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 0 1-8 0"/>
              </svg>
              Tienda
            </Link>
            {user?.is_staff && (
              <Link
                to="/admin"
                onClick={close}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-amber-600 transition hover:bg-amber-50"
              >
                Admin
              </Link>
            )}

            <div className="my-1 h-px bg-stone-100" />

            {user ? (
              <>
                <Link
                  to="/cuenta"
                  onClick={close}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-stone-900 text-[10px] font-bold text-white">
                    {initials}
                  </div>
                  {user.first_name || 'Mi cuenta'}
                </Link>
                <button
                  onClick={() => { handleLogout(); close() }}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-500 transition hover:bg-red-50"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                    <polyline points="16 17 21 12 16 7"/>
                    <line x1="21" y1="12" x2="9" y2="12"/>
                  </svg>
                  Cerrar sesión
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-2 pt-1 pb-1">
                <Link
                  to="/login"
                  onClick={close}
                  className="rounded-xl border border-stone-200 px-4 py-2.5 text-center text-sm font-semibold text-stone-700 transition hover:bg-stone-50"
                >
                  Ingresar
                </Link>
                <Link
                  to="/registro"
                  onClick={close}
                  className="rounded-xl bg-stone-950 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-stone-800"
                >
                  Crear cuenta
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
