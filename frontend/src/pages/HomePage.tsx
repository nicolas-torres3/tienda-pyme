import { Link } from 'react-router-dom'

import { useProducts } from '../api/catalog'
import { ProductGrid } from '../components/ProductGrid'

export function HomePage() {
  const { data, isLoading } = useProducts({ ordering: '-created_at' })
  const featured = data?.results.slice(0, 8) ?? []

  return (
    <div>
      <section className="relative overflow-hidden bg-stone-950">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'linear-gradient(to right,#ffffff 1px,transparent 1px),linear-gradient(to bottom,#ffffff 1px,transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-20 sm:px-6 sm:pb-32 sm:pt-28 lg:px-8">
          <div className="max-w-4xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-amber-400">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" />
              E-commerce para pymes
            </div>

            <h1 className="text-balance text-5xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
              Tu tienda,
              <br />
              <span className="text-amber-400">sin límites.</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-stone-400">
              Catálogo profesional, carrito inteligente y pagos seguros.
              Todo lo que tu negocio necesita para crecer online.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                to="/productos"
                className="inline-flex items-center gap-2.5 rounded-xl bg-amber-500 px-7 py-3.5 font-semibold text-stone-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 active:scale-95"
              >
                Explorar tienda
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                </svg>
              </Link>
              <Link
                to="/registro"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-7 py-3.5 font-semibold text-white transition hover:border-white/30 hover:bg-white/5"
              >
                Crear cuenta gratis
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
              {[
                { value: '+1.000', label: 'Productos' },
                { value: '100%', label: 'Pago seguro' },
                { value: '24/7', label: 'Soporte' },
                { value: '30 días', label: 'Devolución' },
              ].map((s) => (
                <div key={s.label} className="text-center">
                  <p className="text-2xl font-extrabold text-white">{s.value}</p>
                  <p className="mt-1 text-xs uppercase tracking-widest text-stone-500">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-stone-200 bg-white py-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14">
            <div className="flex items-center gap-2.5 text-sm font-medium text-stone-600">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-amber-500">
                <path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3"/><rect x="9" y="11" width="14" height="10" rx="1"/><circle cx="12" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
              </svg>
              Envío a todo Chile
            </div>
            <div className="flex items-center gap-2.5 text-sm font-medium text-stone-600">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-amber-500">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              Pago 100% seguro
            </div>
            <div className="flex items-center gap-2.5 text-sm font-medium text-stone-600">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-amber-500">
                <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.97"/>
              </svg>
              Devoluciones 30 días
            </div>
            <div className="flex items-center gap-2.5 text-sm font-medium text-stone-600">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-amber-500">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
              Soporte en vivo
            </div>
          </div>
        </div>
      </section>

      <section className="bg-stone-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-600">— Novedades</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900">
                Lo más nuevo
              </h2>
            </div>
            <Link
              to="/productos"
              className="group hidden items-center gap-1.5 text-sm font-semibold text-stone-600 transition-colors hover:text-stone-900 sm:flex"
            >
              Ver todo el catálogo
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-0.5">
                <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
              </svg>
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="animate-pulse overflow-hidden rounded-2xl border border-stone-100 bg-white shadow-sm">
                  <div className="aspect-square bg-stone-200" />
                  <div className="border-t border-stone-100 p-4 space-y-2.5">
                    <div className="h-2 w-14 rounded-full bg-stone-200" />
                    <div className="h-4 w-4/5 rounded-full bg-stone-200" />
                    <div className="h-5 w-1/3 rounded-full bg-stone-200 mt-1" />
                    <div className="h-8 w-full rounded-xl bg-stone-200 mt-2" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <ProductGrid products={featured} />
          )}

          <div className="mt-10 text-center sm:hidden">
            <Link
              to="/productos"
              className="inline-flex items-center gap-2 rounded-xl border border-stone-300 px-6 py-2.5 text-sm font-semibold text-stone-700 transition hover:border-stone-400"
            >
              Ver todos los productos
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
              </svg>
            </Link>
          </div>
        </div>
      </section>

      <section className="border-y border-stone-200 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-600">— Plataforma</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900">
              Todo en un solo lugar
            </h2>
          </div>
          <div className="grid grid-cols-1 overflow-hidden rounded-2xl bg-stone-200 gap-px sm:grid-cols-3">
            {[
              {
                n: '01',
                title: 'Catálogo inteligente',
                desc: 'Búsqueda avanzada, filtros por categoría y ordenamiento en tiempo real para encontrar lo que necesitas.',
              },
              {
                n: '02',
                title: 'Pagos seguros',
                desc: 'Integración con Stripe para pagos con tarjeta de débito y crédito. Tu información siempre protegida.',
              },
              {
                n: '03',
                title: 'Panel de control',
                desc: 'Gestiona productos y órdenes desde un dashboard moderno con métricas en tiempo real.',
              },
            ].map((f) => (
              <div key={f.n} className="bg-white px-8 py-10">
                <span className="block text-5xl font-extrabold text-stone-100">{f.n}</span>
                <h3 className="mt-4 text-lg font-bold text-stone-900">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-stone-50 py-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-600">— Únete</p>
          <h2 className="mt-3 text-balance text-4xl font-extrabold tracking-tight text-stone-900">
            ¿Listo para vender en línea?
          </h2>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              to="/registro"
              className="inline-flex items-center gap-2 rounded-xl bg-stone-950 px-7 py-3.5 font-semibold text-white shadow-sm transition hover:bg-stone-800 active:scale-95"
            >
              Crear cuenta gratis
            </Link>
            <Link
              to="/productos"
              className="inline-flex items-center gap-2 rounded-xl border border-stone-300 px-7 py-3.5 font-semibold text-stone-700 transition hover:border-stone-400 hover:text-stone-900"
            >
              Explorar catálogo
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
