import { useOrders } from '../api/orders'
import { useAuthStore } from '../store/auth'
import { formatCLP } from '../lib/format'

const STATUS_CONFIG: Record<string, { label: string; cls: string }> = {
  pending: { label: 'Pendiente', cls: 'bg-amber-100 text-amber-700' },
  paid: { label: 'Pagada', cls: 'bg-emerald-100 text-emerald-700' },
  shipped: { label: 'Enviada', cls: 'bg-blue-100 text-blue-700' },
  delivered: { label: 'Entregada', cls: 'bg-stone-100 text-stone-700' },
  cancelled: { label: 'Cancelada', cls: 'bg-red-100 text-red-600' },
}

export function AccountPage() {
  const user = useAuthStore((s) => s.user)
  const { data, isLoading } = useOrders()
  if (!user) return null

  const orders = data?.results ?? []
  const totalSpent = orders
    .filter((o) => o.status === 'paid' || o.status === 'delivered')
    .reduce((sum, o) => sum + Number(o.total), 0)

  const initials = ((user.first_name?.[0] ?? '') + (user.last_name?.[0] ?? '')).toUpperCase() || user.email[0].toUpperCase()

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Profile header */}
      <div className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            {/* Avatar */}
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-stone-800 to-stone-950 shadow-lg shadow-stone-200">
              <span className="text-2xl font-bold text-white">{initials}</span>
            </div>

            {/* Info */}
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-stone-900">
                {user.first_name && user.last_name
                  ? `${user.first_name} ${user.last_name}`
                  : 'Mi cuenta'}
              </h1>
              <p className="mt-0.5 text-stone-500">{user.email}</p>
              {user.is_staff && (
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                  <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/></svg>
                  Administrador
                </span>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-stone-200 bg-stone-50 px-5 py-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">Pedidos</p>
              <p className="mt-1 text-3xl font-extrabold text-stone-900">{orders.length}</p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-stone-50 px-5 py-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">Total gastado</p>
              <p className="mt-1 text-2xl font-extrabold text-stone-900">{formatCLP(totalSpent)}</p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-stone-50 px-5 py-4 col-span-2 sm:col-span-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">Miembro desde</p>
              <p className="mt-1 text-lg font-bold text-stone-900">2024</p>
            </div>
          </div>
        </div>
      </div>

      {/* Orders */}
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-stone-900">Mis pedidos</h2>
          {orders.length > 0 && (
            <span className="text-sm text-stone-500">{orders.length} pedido{orders.length !== 1 ? 's' : ''}</span>
          )}
        </div>

        {isLoading && (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 rounded-2xl border border-stone-200 bg-white animate-pulse" />
            ))}
          </div>
        )}

        {!isLoading && orders.length === 0 && (
          <div className="flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed border-stone-200 bg-white py-16 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-stone-200">
              <rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h2a1 1 0 0 1 1 1l3 3v3h-6V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
            </svg>
            <div>
              <p className="font-semibold text-stone-700">Aún no tienes pedidos</p>
              <p className="mt-1 text-sm text-stone-400">¡Explora el catálogo y haz tu primera compra!</p>
            </div>
            <a
              href="/productos"
              className="rounded-xl bg-stone-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800"
            >
              Ver productos
            </a>
          </div>
        )}

        <ul className="space-y-4">
          {orders.map((order) => {
            const cfg = STATUS_CONFIG[order.status] ?? { label: order.status_display, cls: 'bg-stone-100 text-stone-600' }
            return (
              <li
                key={order.id}
                className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:shadow-md"
              >
                {/* Order header */}
                <div className="flex items-center justify-between border-b border-stone-100 bg-stone-50 px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-stone-900">Orden #{order.id}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${cfg.cls}`}>
                      {cfg.label}
                    </span>
                  </div>
                  <span className="text-xs text-stone-400">
                    {new Date(order.created_at).toLocaleDateString('es-CL', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>

                {/* Order body */}
                <div className="flex items-center justify-between px-5 py-4">
                  <div>
                    <p className="text-sm text-stone-600">
                      {order.items.length} ítem{order.items.length !== 1 ? 's' : ''}
                      {' · '}
                      <span className="text-stone-400">
                        {order.items.map((i) => i.product_name).slice(0, 2).join(', ')}
                        {order.items.length > 2 ? ` y ${order.items.length - 2} más` : ''}
                      </span>
                    </p>
                  </div>
                  <span className="text-lg font-bold text-stone-900">{formatCLP(order.total)}</span>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
