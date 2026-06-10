import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { useProduct } from '../api/catalog'
import { useCart } from '../hooks/useCart'
import { formatCLP } from '../lib/format'
import type { Product } from '../types/catalog'

export function ProductDetailPage() {
  const { slug = '' } = useParams()
  const { data: product, isLoading, isError } = useProduct(slug)
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)
  const [quantity, setQuantity] = useState(1)

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid animate-pulse gap-10 md:grid-cols-2">
          <div className="aspect-square rounded-2xl bg-stone-200" />
          <div className="space-y-4">
            <div className="h-3 w-24 rounded-full bg-stone-200" />
            <div className="h-8 w-3/4 rounded-full bg-stone-200" />
            <div className="h-7 w-1/3 rounded-full bg-stone-200" />
            <div className="mt-6 space-y-2">
              <div className="h-4 rounded-full bg-stone-200" />
              <div className="h-4 w-5/6 rounded-full bg-stone-200" />
              <div className="h-4 w-4/6 rounded-full bg-stone-200" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (isError || !product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto text-stone-300">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <p className="mt-4 text-lg font-semibold text-stone-700">Producto no encontrado</p>
        <Link to="/productos" className="mt-4 inline-block text-sm font-medium text-amber-600 hover:text-amber-700">
          ← Volver al catálogo
        </Link>
      </div>
    )
  }

  const image = product.images[0]?.url

  const discount = product.compare_at_price
    ? Math.round((1 - Number(product.price) / Number(product.compare_at_price)) * 100)
    : null

  const handleAdd = () => {
    const asProduct: Product = {
      id: product.id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      compare_at_price: product.compare_at_price,
      category: product.category.slug,
      image: image ?? null,
      stock: product.stock,
      in_stock: product.in_stock,
    }
    addItem(asProduct, quantity)
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Breadcrumb + back */}
      <div className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <nav className="flex items-center gap-2 text-sm text-stone-500">
              <Link to="/" className="transition-colors hover:text-amber-600">Inicio</Link>
              <span className="text-stone-300">/</span>
              <Link to="/productos" className="transition-colors hover:text-amber-600">Catálogo</Link>
              <span className="text-stone-300">/</span>
              <span className="line-clamp-1 font-medium text-stone-900">{product.name}</span>
            </nav>
            <Link
              to="/productos"
              className="hidden shrink-0 items-center gap-1.5 text-sm font-medium text-stone-500 transition-colors hover:text-stone-900 sm:flex"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
              </svg>
              Volver al catálogo
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Back button — mobile */}
        <Link
          to="/productos"
          className="mb-8 inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-600 shadow-sm transition hover:border-stone-300 hover:text-stone-900 sm:hidden"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
          </svg>
          Volver al catálogo
        </Link>
        <div className="grid gap-10 md:grid-cols-2">

          {/* Image */}
          <div className="group relative overflow-hidden rounded-2xl bg-white shadow-sm border border-stone-200">
            {image ? (
              <img
                src={image}
                alt={product.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex aspect-square items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-stone-200">
                  <rect x="3" y="3" width="18" height="18" rx="2"/>
                  <circle cx="8.5" cy="8.5" r="1.5"/>
                  <polyline points="21 15 16 10 5 21"/>
                </svg>
              </div>
            )}
            {discount && (
              <div className="absolute left-4 top-4 rounded-full bg-amber-500 px-3 py-1 text-sm font-bold text-white shadow-md">
                -{discount}%
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-600">
              {product.category.name}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900">
              {product.name}
            </h1>

            {/* Price */}
            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-3xl font-bold text-stone-900">{formatCLP(product.price)}</span>
              {product.compare_at_price && (
                <span className="text-lg text-stone-400 line-through">
                  {formatCLP(product.compare_at_price)}
                </span>
              )}
              {discount && (
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-sm font-semibold text-amber-700">
                  Ahorra {discount}%
                </span>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <p className="mt-6 whitespace-pre-line leading-relaxed text-stone-600">
                {product.description}
              </p>
            )}

            {/* Stock indicator */}
            <div className="mt-4 flex items-center gap-2">
              <div className={`h-2 w-2 rounded-full ${product.in_stock ? 'bg-emerald-500' : 'bg-stone-300'}`} />
              <span className={`text-sm font-medium ${product.in_stock ? 'text-emerald-600' : 'text-stone-400'}`}>
                {product.in_stock
                  ? product.stock <= 5
                    ? `¡Solo quedan ${product.stock}!`
                    : 'En stock'
                  : 'Sin stock'}
              </span>
            </div>

            {/* Quantity + Add to cart */}
            {product.in_stock && (
              <div className="mt-6 flex items-center gap-3">
                <div className="flex items-center overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-11 w-11 items-center justify-center text-stone-500 transition hover:bg-stone-50 hover:text-stone-900"
                  >
                    −
                  </button>
                  <span className="w-10 text-center text-sm font-bold text-stone-900">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="flex h-11 w-11 items-center justify-center text-stone-500 transition hover:bg-stone-50 hover:text-stone-900"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={handleAdd}
                  disabled={!product.in_stock}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-6 py-3 font-semibold transition active:scale-95 ${
                    added
                      ? 'bg-emerald-500 text-white'
                      : 'bg-stone-950 text-white shadow-sm hover:bg-stone-800'
                  }`}
                >
                  {added ? (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12"/>
                      </svg>
                      ¡Agregado al carrito!
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                        <line x1="3" y1="6" x2="21" y2="6"/>
                        <path d="M16 10a4 4 0 0 1-8 0"/>
                      </svg>
                      Agregar al carrito
                    </>
                  )}
                </button>
              </div>
            )}

            {!product.in_stock && (
              <div className="mt-6 rounded-xl border border-stone-200 bg-stone-50 p-4 text-center">
                <p className="text-sm font-medium text-stone-500">Este producto está sin stock por el momento</p>
              </div>
            )}

            {/* Trust badges */}
            <div className="mt-8 grid grid-cols-3 gap-3 border-t border-stone-100 pt-6">
              {[
                {
                  icon: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M5 17H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3"/><rect x="9" y="11" width="14" height="10" rx="1"/><circle cx="12" cy="21" r="1"/><circle cx="20" cy="21" r="1"/></svg>,
                  label: 'Envío a Chile',
                },
                {
                  icon: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
                  label: 'Pago seguro',
                },
                {
                  icon: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.97"/></svg>,
                  label: 'Devoluciones',
                },
              ].map((b) => (
                <div key={b.label} className="flex flex-col items-center gap-1.5 rounded-xl bg-stone-50 py-3 text-center">
                  <span className="text-amber-600">{b.icon}</span>
                  <span className="text-xs font-medium text-stone-500">{b.label}</span>
                </div>
              ))}
            </div>

            <p className="mt-4 text-xs text-stone-400">SKU: {product.sku}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
