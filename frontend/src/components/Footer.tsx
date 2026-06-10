import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="bg-stone-950 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4">

          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="block select-none">
              <span className="text-xl font-extrabold tracking-tight">
                TIENDA<span className="text-amber-400">PYME</span>
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-stone-400">
              La plataforma de e-commerce pensada para pymes. Simple, profesional y lista para vender.
            </p>
            <div className="mt-5 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-stone-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                En línea
              </span>
            </div>
          </div>

          {/* Tienda */}
          <div>
            <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-stone-500">Tienda</h3>
            <ul className="space-y-2.5">
              <li>
                <Link to="/productos" className="text-sm text-stone-400 transition-colors hover:text-white">
                  Todos los productos
                </Link>
              </li>
              <li>
                <Link to="/carrito" className="text-sm text-stone-400 transition-colors hover:text-white">
                  Carrito
                </Link>
              </li>
              <li>
                <Link to="/" className="text-sm text-stone-400 transition-colors hover:text-white">
                  Novedades
                </Link>
              </li>
            </ul>
          </div>

          {/* Cuenta */}
          <div>
            <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-stone-500">Mi cuenta</h3>
            <ul className="space-y-2.5">
              <li>
                <Link to="/login" className="text-sm text-stone-400 transition-colors hover:text-white">
                  Iniciar sesión
                </Link>
              </li>
              <li>
                <Link to="/registro" className="text-sm text-stone-400 transition-colors hover:text-white">
                  Registrarse
                </Link>
              </li>
              <li>
                <Link to="/cuenta" className="text-sm text-stone-400 transition-colors hover:text-white">
                  Mi perfil
                </Link>
              </li>
            </ul>
          </div>

          {/* Garantías */}
          <div>
            <h3 className="mb-4 text-xs font-bold uppercase tracking-widest text-stone-500">Garantías</h3>
            <ul className="space-y-2.5">
              {[
                'Envíos a todo Chile',
                'Pago 100% seguro',
                'Devoluciones 30 días',
                'Soporte en vivo',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2 text-sm text-stone-400">
                  <span className="text-amber-500 text-xs">✦</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row">
          <p className="text-xs text-stone-600">
            © {new Date().getFullYear()} TiendaPyme. Todos los derechos reservados.
          </p>
          <div className="flex items-center gap-6">
            <span className="text-xs text-stone-600">Pagos seguros con Stripe</span>
            <span className="text-xs text-stone-600">Hecho en Chile 🇨🇱</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
