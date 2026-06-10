import { useState } from 'react'
import { Link } from 'react-router-dom'

import { useCart } from '../hooks/useCart'
import { formatCLP } from '../lib/format'
import type { Product } from '../types/catalog'

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart()
  const [added, setAdded] = useState(false)

  const discount = product.compare_at_price
    ? Math.round((1 - Number(product.price) / Number(product.compare_at_price)) * 100)
    : null

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    addItem(product)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-stone-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      {/* Image */}
      <Link to={`/productos/${product.slug}`} className="relative block">
        <div className="aspect-square overflow-hidden bg-stone-50">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-stone-200">
                <rect x="3" y="3" width="18" height="18" rx="2"/>
                <circle cx="8.5" cy="8.5" r="1.5"/>
                <polyline points="21 15 16 10 5 21"/>
              </svg>
            </div>
          )}
        </div>

        {discount && (
          <div className="absolute left-3 top-3 z-10 rounded-full bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
            -{discount}%
          </div>
        )}

        {!product.in_stock && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/75 backdrop-blur-[2px]">
            <span className="rounded-full bg-stone-900/85 px-4 py-1.5 text-xs font-semibold text-white">
              Sin stock
            </span>
          </div>
        )}
      </Link>

      {/* Info */}
      <div className="flex flex-1 flex-col border-t border-stone-100 p-4">
        {product.category && (
          <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-amber-600">
            {product.category}
          </p>
        )}
        <Link to={`/productos/${product.slug}`} className="flex-1">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-stone-800 transition-colors hover:text-amber-600">
            {product.name}
          </h3>
        </Link>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-lg font-extrabold text-stone-950">{formatCLP(product.price)}</span>
          {product.compare_at_price && (
            <span className="text-xs text-stone-400 line-through">
              {formatCLP(product.compare_at_price)}
            </span>
          )}
        </div>

        <div className="mt-3">
          {product.in_stock ? (
            <button
              onClick={handleAdd}
              className={`w-full rounded-xl py-2.5 text-xs font-bold transition-all ${
                added
                  ? 'bg-emerald-500 text-white'
                  : 'bg-stone-950 text-white hover:bg-amber-500 hover:text-stone-950'
              }`}
            >
              {added ? (
                <span className="flex items-center justify-center gap-1.5">
                  <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  ¡Agregado!
                </span>
              ) : (
                'Agregar al carrito'
              )}
            </button>
          ) : (
            <div className="w-full rounded-xl border border-stone-200 py-2.5 text-center text-xs font-medium text-stone-400">
              Sin stock
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
