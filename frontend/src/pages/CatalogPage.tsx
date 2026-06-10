import { useState } from 'react'

import { useCategories, useProducts } from '../api/catalog'
import { ProductGrid } from '../components/ProductGrid'

export function CatalogPage() {
  const [category, setCategory] = useState('')
  const [search, setSearch] = useState('')
  const [ordering, setOrdering] = useState('-created_at')

  const { data: categories } = useCategories()
  const { data, isLoading, isError } = useProducts({
    category: category || undefined,
    search: search || undefined,
    ordering,
  })

  const activeCategoryName = category
    ? categories?.find((c) => c.slug === category)?.name
    : null

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="relative overflow-hidden bg-stone-950 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(to right,#ffffff 1px,transparent 1px),linear-gradient(to bottom,#ffffff 1px,transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-amber-400">— Tienda</p>
              <h1 className="mt-2 text-4xl font-extrabold tracking-tight">Todo el catálogo</h1>
              <p className="mt-2 text-sm text-stone-400">
                {data
                  ? `${data.count} producto${data.count !== 1 ? 's' : ''} disponible${data.count !== 1 ? 's' : ''}`
                  : 'Cargando productos…'}
              </p>
            </div>
            <span className="flex items-center gap-1.5 text-xs text-stone-500">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Siempre actualizado
            </span>
          </div>
        </div>
      </div>

      <div className="sticky top-16 z-30 border-b border-stone-200 bg-white/95 shadow-sm backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 overflow-x-auto py-3 scrollbar-hide">
            <div className="relative shrink-0">
              <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-stone-400">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
              </div>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar producto…"
                className="w-44 rounded-xl border border-stone-200 bg-stone-50 py-2 pl-9 pr-4 text-sm placeholder:text-stone-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
            </div>

            <span className="h-5 w-px shrink-0 bg-stone-200" />

            <button
              onClick={() => setCategory('')}
              className={`shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold transition-all ${
                category === ''
                  ? 'bg-amber-500 text-stone-950 shadow-sm'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              Todos
            </button>
            {categories?.map((c) => (
              <button
                key={c.id}
                onClick={() => setCategory(c.slug)}
                className={`shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold transition-all ${
                  category === c.slug
                    ? 'bg-amber-500 text-stone-950 shadow-sm'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {c.name}
              </button>
            ))}

            <div className="ml-auto shrink-0">
              <select
                value={ordering}
                onChange={(e) => setOrdering(e.target.value)}
                className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm font-medium text-stone-700 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              >
                <option value="-created_at">Más recientes</option>
                <option value="price">Precio ↑</option>
                <option value="-price">Precio ↓</option>
                <option value="name">A–Z</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {isLoading && (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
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
        )}

        {isError && (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-red-100 bg-red-50 py-16 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-red-300">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <p className="font-semibold text-red-700">Error al cargar productos</p>
            <p className="text-sm text-red-500">Verifica que el backend esté activo</p>
          </div>
        )}

        {data && data.results.length === 0 && !isLoading && (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-stone-200 bg-white py-20 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-stone-300">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <p className="font-semibold text-stone-700">Sin resultados</p>
            <p className="text-sm text-stone-400">Intenta con otros filtros o términos de búsqueda</p>
            <button
              onClick={() => { setSearch(''); setCategory('') }}
              className="mt-2 rounded-xl bg-stone-100 px-5 py-2 text-sm font-semibold text-stone-700 transition hover:bg-stone-200"
            >
              Limpiar filtros
            </button>
          </div>
        )}

        {data && data.results.length > 0 && (
          <>
            <div className="mb-6 flex items-center justify-between">
              <p className="text-sm text-stone-500">
                <span className="font-semibold text-stone-900">{data.count}</span>{' '}
                resultado{data.count !== 1 ? 's' : ''}
                {activeCategoryName && (
                  <span> en{' '}
                    <span className="font-semibold text-amber-600">{activeCategoryName}</span>
                  </span>
                )}
                {search && (
                  <span> para{' '}
                    <span className="font-semibold text-amber-600">"{search}"</span>
                  </span>
                )}
              </p>
              {(category || search) && (
                <button
                  onClick={() => { setSearch(''); setCategory('') }}
                  className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
                >
                  Limpiar
                  <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              )}
            </div>
            <ProductGrid products={data.results} />
          </>
        )}
      </div>
    </div>
  )
}
