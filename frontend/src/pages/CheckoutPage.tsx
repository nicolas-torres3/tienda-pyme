import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'

import { useCreateCheckout } from '../api/orders'
import { TextField } from '../components/TextField'
import { useCart } from '../hooks/useCart'
import { formatCLP } from '../lib/format'

function Step({ n, label, active }: { n: number; label: string; active: boolean }) {
  return (
    <div className={`flex items-center gap-2 text-sm font-medium ${active ? 'text-stone-900' : 'text-stone-400'}`}>
      <div className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${active ? 'bg-amber-500 text-stone-950' : 'border-2 border-stone-200 text-stone-400'}`}>
        {n}
      </div>
      <span className="hidden sm:inline">{label}</span>
    </div>
  )
}

export function CheckoutPage() {
  const { lines, count, subtotal } = useCart()
  const checkout = useCreateCheckout()
  const [form, setForm] = useState({
    shipping_name: '',
    shipping_address: '',
    shipping_city: '',
    shipping_region: '',
    shipping_phone: '',
  })

  const update = (key: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }))

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    checkout.mutate(form, {
      onSuccess: (data) => {
        window.location.href = data.checkout_url
      },
    })
  }

  if (count === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-stone-100">
          <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-stone-300">
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
        </div>
        <h1 className="mt-6 text-2xl font-extrabold text-stone-900">No hay nada que pagar</h1>
        <p className="mt-2 text-stone-500">Agrega productos al carrito primero.</p>
        <Link
          to="/productos"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-stone-950 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-stone-800"
        >
          Ver productos
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
          </svg>
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Steps header */}
      <div className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Step n={1} label="Carrito" active={false} />
            <div className="h-px flex-1 bg-stone-200" />
            <Step n={2} label="Datos de envío" active={true} />
            <div className="h-px flex-1 bg-stone-200" />
            <Step n={3} label="Pago" active={false} />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-3">

          {/* Shipping form */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
              <h1 className="text-xl font-bold text-stone-900">Datos de envío</h1>
              <p className="mt-1 text-sm text-stone-500">Ingresa la dirección donde recibirás tu pedido</p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <TextField
                  label="Nombre completo"
                  value={form.shipping_name}
                  onChange={update('shipping_name')}
                  placeholder="Juan Pérez"
                  required
                />
                <TextField
                  label="Dirección"
                  value={form.shipping_address}
                  onChange={update('shipping_address')}
                  placeholder="Av. Ejemplo 123, Dpto 4"
                  required
                />
                <div className="grid grid-cols-2 gap-4">
                  <TextField
                    label="Ciudad"
                    value={form.shipping_city}
                    onChange={update('shipping_city')}
                    placeholder="Santiago"
                    required
                  />
                  <TextField
                    label="Región"
                    value={form.shipping_region}
                    onChange={update('shipping_region')}
                    placeholder="Región Metropolitana"
                  />
                </div>
                <TextField
                  label="Teléfono"
                  value={form.shipping_phone}
                  onChange={update('shipping_phone')}
                  placeholder="+56 9 1234 5678"
                />

                {checkout.isError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    No se pudo iniciar el pago. Intenta de nuevo.
                  </div>
                )}

                <button
                  type="submit"
                  disabled={checkout.isPending}
                  className="w-full rounded-xl bg-stone-950 py-3.5 font-semibold text-white shadow-sm transition hover:bg-stone-800 active:scale-95 disabled:bg-stone-200 disabled:text-stone-400"
                >
                  {checkout.isPending ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                      </svg>
                      Procesando…
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      Continuar al pago
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                      </svg>
                    </span>
                  )}
                </button>

                <div className="flex items-center justify-center gap-2 text-xs text-stone-400">
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                  Pago 100% seguro con Stripe
                </div>
              </form>
            </div>

            <div className="mt-4">
              <Link
                to="/carrito"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-500 transition-colors hover:text-stone-900"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
                </svg>
                Volver al carrito
              </Link>
            </div>
          </div>

          {/* Order summary */}
          <div>
            <div className="sticky top-24 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
              <h2 className="font-bold text-stone-900">Tu pedido</h2>
              <div className="mt-4 space-y-3">
                {lines.map((line) => (
                  <div key={line.key} className="flex items-center gap-3">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-stone-100 bg-stone-50">
                      {line.product.image && (
                        <img src={line.product.image} alt={line.product.name} className="h-full w-full object-cover" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-sm font-medium text-stone-800">{line.product.name}</p>
                      <p className="text-xs text-stone-500">× {line.quantity}</p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold text-stone-900">
                      {formatCLP(Number(line.product.price) * line.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="my-4 border-t border-stone-100" />

              <div className="flex items-center justify-between">
                <span className="font-semibold text-stone-700">Total</span>
                <span className="text-xl font-bold text-stone-900">{formatCLP(subtotal)}</span>
              </div>
              <p className="mt-1 text-xs text-stone-400">Impuestos incluidos</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
