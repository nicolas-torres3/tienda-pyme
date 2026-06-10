import { Link } from 'react-router-dom'

export function CheckoutCancelPage() {
  return (
    <div className="min-h-screen bg-stone-50 py-16">
      <div className="mx-auto max-w-md px-4 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-100">
          <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-amber-500">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>

        <h1 className="mt-6 text-2xl font-bold text-stone-900">Pago cancelado</h1>
        <p className="mt-3 text-stone-500">
          No se realizó ningún cobro. Tu carrito sigue guardado y puedes intentarlo cuando quieras.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            to="/carrito"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-stone-950 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-stone-800"
          >
            Volver al carrito
          </Link>
          <Link
            to="/productos"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-6 py-3 font-semibold text-stone-700 shadow-sm transition hover:border-stone-300"
          >
            Explorar productos
          </Link>
        </div>
      </div>
    </div>
  )
}
