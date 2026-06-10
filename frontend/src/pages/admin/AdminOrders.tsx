import { useAdminOrders, useUpdateOrderStatus } from '../../api/admin'
import { formatCLP } from '../../lib/format'

const STATUSES: [string, string][] = [
  ['pending', 'Pendiente'],
  ['paid', 'Pagada'],
  ['shipped', 'Enviada'],
  ['delivered', 'Entregada'],
  ['cancelled', 'Cancelada'],
]

const STATUS_BADGE: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  paid: 'bg-emerald-100 text-emerald-700',
  shipped: 'bg-blue-100 text-blue-700',
  delivered: 'bg-indigo-100 text-indigo-700',
  cancelled: 'bg-red-100 text-red-600',
}

export function AdminOrders() {
  const { data: orders, isLoading } = useAdminOrders()
  const updateStatus = useUpdateOrderStatus()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Órdenes</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          {orders?.length ?? 0} orden{orders?.length !== 1 ? 'es' : ''} registrada{orders?.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {isLoading ? (
          <div className="space-y-3 p-6">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-14 rounded-xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wide text-slate-400">Orden</th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wide text-slate-400">Cliente</th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wide text-slate-400">Fecha</th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wide text-slate-400">Total</th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wide text-slate-400">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders?.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-16 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-slate-200"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                        <p className="text-sm text-slate-400">Aún no hay órdenes</p>
                      </div>
                    </td>
                  </tr>
                )}
                {orders?.map((order) => (
                  <tr key={order.id} className="transition hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <span className="font-bold text-slate-900">#{order.id}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-slate-800">{order.shipping_name}</p>
                        <p className="text-xs text-slate-400">
                          {order.shipping_city}{order.shipping_region ? `, ${order.shipping_region}` : ''}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {new Date(order.created_at).toLocaleDateString('es-CL', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">{formatCLP(order.total)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS_BADGE[order.status] ?? 'bg-slate-100 text-slate-500'}`}>
                          {STATUSES.find(([v]) => v === order.status)?.[1] ?? order.status}
                        </span>
                        <select
                          value={order.status}
                          onChange={(e) => updateStatus.mutate({ id: order.id, status: e.target.value })}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600 focus:border-indigo-500 focus:outline-none"
                        >
                          {STATUSES.map(([value, label]) => (
                            <option key={value} value={value}>{label}</option>
                          ))}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
