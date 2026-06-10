import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { useDashboardStats } from '../../api/admin'
import { formatCLP } from '../../lib/format'

const STAT_CONFIG = [
  {
    key: 'revenue' as const,
    label: 'Ingresos totales',
    format: (v: number) => formatCLP(v),
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
      </svg>
    ),
    color: 'bg-emerald-50 text-emerald-600',
    valueColor: 'text-emerald-700',
  },
  {
    key: 'orders_total' as const,
    label: 'Total órdenes',
    format: (v: number) => String(v),
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
      </svg>
    ),
    color: 'bg-blue-50 text-blue-600',
    valueColor: 'text-slate-900',
  },
  {
    key: 'orders_paid' as const,
    label: 'Órdenes pagadas',
    format: (v: number) => String(v),
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
    ),
    color: 'bg-indigo-50 text-indigo-600',
    valueColor: 'text-slate-900',
  },
  {
    key: 'low_stock' as const,
    label: 'Bajo stock',
    format: (v: number) => String(v),
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
      </svg>
    ),
    color: 'bg-amber-50 text-amber-600',
    valueColor: 'text-amber-700',
  },
]

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-lg">
      <p className="mb-1 text-xs font-semibold text-slate-400">{label}</p>
      <p className="text-sm font-bold text-slate-900">{formatCLP(payload[0]?.value ?? 0)}</p>
    </div>
  )
}

export function AdminDashboard() {
  const { data, isLoading } = useDashboardStats()

  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-white animate-pulse border border-slate-200" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Page title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Resumen general de la tienda</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {STAT_CONFIG.map((cfg) => {
          const value = data[cfg.key] as number
          return (
            <div key={cfg.key} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">{cfg.label}</p>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${cfg.color}`}>
                  {cfg.icon}
                </div>
              </div>
              <p className={`mt-3 text-2xl font-extrabold ${cfg.valueColor}`}>
                {cfg.format(value)}
              </p>
            </div>
          )
        })}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Line chart - sales by day */}
        <div className="lg:col-span-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="font-bold text-slate-900">Ventas por día</h2>
            <p className="mt-0.5 text-xs text-slate-400">Últimos 30 días</p>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={data.sales_by_day} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" fontSize={11} tick={{ fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis fontSize={11} tick={{ fill: '#94a3b8' }} axisLine={false} tickLine={false} width={55} tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="total"
                stroke="#4f46e5"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5, fill: '#4f46e5', stroke: 'white', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Bar chart - top products */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="font-bold text-slate-900">Top productos</h2>
            <p className="mt-0.5 text-xs text-slate-400">Por unidades vendidas</p>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data.top_products} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="product_name" fontSize={10} tick={{ fill: '#94a3b8' }} axisLine={false} tickLine={false} interval={0} />
              <YAxis fontSize={11} tick={{ fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="qty" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top products table */}
      {data.top_products.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-4">
            <h2 className="font-bold text-slate-900">Productos más vendidos</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {data.top_products.map((p, idx) => (
              <div key={p.product_name} className="flex items-center gap-4 px-6 py-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-500">
                  {idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800">{p.product_name}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-900">{p.qty} uds</p>
                  <p className="text-xs text-slate-400">{formatCLP(p.revenue)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
