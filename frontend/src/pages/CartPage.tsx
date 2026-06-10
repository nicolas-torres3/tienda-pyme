import { Link, useNavigate } from 'react-router-dom'

import { useCart } from '../hooks/useCart'
import { formatCLP } from '../lib/format'

export function CartPage() {
  const { lines, subtotal, setQuantity, removeItem } = useCart()
  const navigate = useNavigate()

  if (lines.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-stone-100">
          <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-stone-300">
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
        </div>
        <h1 className="mt-6 text-2xl font-extrabold text-stone-900">Tu carrito está vacío</h1>
        <p className="mt-2 text-stone-500">Agrega productos desde el catálogo y aparecerán aquí.</p>
        <Link
          to="/productos"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-stone-950 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-stone-800"
        >
          Explorar productos
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
          </svg>
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-extrabold tracking-tight text-stone-900">Carrito</h1>
          <span className="rounded-full bg-stone-100 px-3.5 py-1 text-sm font-bold text-stone-700">
            {lines.length} {lines.length === 1 ? 'ítem' : 'ítems'}
          </span>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Items */}
          <div className="lg:col-span-2">
            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
              {lines.map((line, idx) => (
                <div
                  key={line.key}
                  className={`flex items-center gap-4 p-5 ${idx < lines.length - 1 ? 'border-b border-stone-100' : ''}`}
                >
                  {/* Image */}
                  <Link
                    to={`/productos/${line.product.slug}`}
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-stone-100 bg-stone-50"
                  >
                    {line.product.image ? (
                      <img
                        src={line.product.image}
                        alt={line.product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-stone-300">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                          <rect x="3" y="3" width="18" height="18" rx="2"/>
                          <circle cx="8.5" cy="8.5" r="1.5"/>
                          <polyline points="21 15 16 10 5 21"/>
                        </svg>
                      </div>
                    )}
                  </Link>

                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/productos/${line.product.slug}`}
                      className="line-clamp-1 font-semibold text-stone-900 transition-colors hover:text-amber-600"
                    >
                      {line.product.name}
                    </Link>
                    <p className="mt-0.5 text-sm text-stone-500">{formatCLP(line.product.price)} c/u</p>
                  </div>

                  {/* Quantity */}
                  <div className="flex items-center overflow-hidden rounded-xl border border-stone-200 bg-stone-50">
                    <button
                      onClick={() => setQuantity(line, Math.max(1, line.quantity - 1))}
                      className="flex h-9 w-9 items-center justify-center text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-sm font-bold text-stone-800">{line.quantity}</span>
                    <button
                      onClick={() => setQuantity(line, line.quantity + 1)}
                      className="flex h-9 w-9 items-center justify-center text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
                    >
                      +
                    </button>
                  </div>

                  {/* Subtotal */}
                  <div className="hidden w-24 text-right sm:block">
                    <span className="font-semibold text-stone-900">
                      {formatCLP(Number(line.product.price) * line.quantity)}
                    </span>
                  </div>

                  {/* Remove */}
                  <button
                    onClick={() => removeItem(line)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-stone-300 transition hover:bg-red-50 hover:text-red-500"
                    aria-label="Quitar del carrito"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                    </svg>
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-4">
              <Link
                to="/productos"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-500 transition-colors hover:text-stone-900"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
                </svg>
                Seguir comprando
              </Link>
            </div>
          </div>

          {/* Summary */}
          <div>
            <div className="sticky top-24 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-stone-900">Resumen del pedido</h2>

              <div className="mt-4 space-y-3">
                {lines.map((line) => (
                  <div key={line.key} className="flex justify-between text-sm">
                    <span className="mr-2 flex-1 line-clamp-1 text-stone-600">
                      {line.quantity} × {line.product.name}
                    </span>
                    <span className="shrink-0 font-medium text-stone-900">
                      {formatCLP(Number(line.product.price) * line.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="my-4 border-t border-stone-100" />

              <div className="flex items-center justify-between">
                <span className="font-semibold text-stone-700">Subtotal</span>
                <span className="text-xl font-extrabold text-stone-900">{formatCLP(subtotal)}</span>
              </div>

              <p className="mt-2 text-xs text-stone-400">Envío calculado en el checkout</p>

              <button
                onClick={() => navigate('/checkout')}
                className="mt-5 w-full rounded-xl bg-stone-950 py-3.5 font-semibold text-white shadow-sm transition hover:bg-stone-800 active:scale-95"
              >
                Ir a pagar →
              </button>

              <div className="mt-4 flex items-center justify-center gap-4 text-xs text-stone-400">
                <span className="flex items-center gap-1">
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                  Pago seguro
                </span>
                <span className="flex items-center gap-1">
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  SSL encriptado
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
