import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router-dom'

import { useOrder } from '../api/orders'
import { formatCLP } from '../lib/format'

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  paid: 'bg-emerald-100 text-emerald-700',
  shipped: 'bg-blue-100 text-blue-700',
  delivered: 'bg-stone-100 text-stone-700',
  cancelled: 'bg-red-100 text-red-600',
}

export function CheckoutSuccessPage() {
  const [params] = useSearchParams()
  const orderId = Number(params.get('order')) || null
  const { data: order, isLoading } = useOrder(orderId)
  const queryClient = useQueryClient()

  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ['cart'] })
  }, [queryClient])

  return (
    <div className="min-h-screen bg-stone-50 py-16">
      <div className="mx-auto max-w-lg px-4">

        {/* Success header */}
        <div className="text-center">
          <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
            <div className="absolute inset-0 animate-ping rounded-full bg-emerald-100 opacity-75" />
            <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500 shadow-lg shadow-emerald-200">
              <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </div>
          </div>

          <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-stone-900">
            ¡Gracias por tu compra!
          </h1>
          <p className="mt-2 text-stone-500">
            Tu pedido fue confirmado. Te avisaremos cuando esté en camino.
          </p>
        </div>

        {/* Order details */}
        {isLoading && (
          <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-6 animate-pulse">
            <div className="space-y-3">
              <div className="h-4 w-1/3 rounded bg-stone-100" />
              <div className="h-4 w-2/3 rounded bg-stone-100" />
            </div>
          </div>
        )}

        {order && (
          <div className="mt-8 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
            {/* Order header */}
            <div className="border-b border-stone-100 bg-stone-50 px-6 py-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-stone-500">Número de orden</p>
                  <p className="mt-0.5 font-bold text-stone-900">#{order.id}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${STATUS_COLORS[order.status] ?? 'bg-stone-100 text-stone-600'}`}>
                  {order.status_display}
                </span>
              </div>
            </div>

            {/* Items */}
            <div className="px-6 py-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-400">Productos</p>
              <ul className="space-y-2">
                {order.items.map((it) => (
                  <li key={it.id} className="flex items-center justify-between text-sm">
                    <span className="text-stone-600">
                      <span className="font-medium text-stone-900">{it.quantity}×</span> {it.product_name}
                    </span>
                    <span className="font-semibold text-stone-900">{formatCLP(it.line_total)}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Total */}
            <div className="flex items-center justify-between border-t border-stone-100 bg-stone-50 px-6 py-4">
              <span className="font-bold text-stone-900">Total pagado</span>
              <span className="text-xl font-extrabold text-stone-900">{formatCLP(order.total)}</span>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            to="/productos"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white py-3 font-semibold text-stone-700 shadow-sm transition hover:border-stone-300 hover:text-stone-900"
          >
            Seguir comprando
          </Link>
          <Link
            to="/cuenta"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-stone-950 py-3 font-semibold text-white shadow-sm transition hover:bg-stone-800"
          >
            Ver mis pedidos →
          </Link>
        </div>
      </div>
    </div>
  )
}
