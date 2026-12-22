# Arquitectura — Tienda Pyme

## Vista general

Tienda Pyme es una aplicación fullstack desacoplada: un backend REST en Django y una SPA React que se comunica con él exclusivamente vía HTTP/JSON.

```
┌──────────────────────────────────────────────────────────────┐
│                        CLIENTE (Browser)                      │
│                                                               │
│   React 19 + TypeScript                                       │
│   ├── TanStack Query  (caché de datos del servidor)           │
│   ├── Zustand         (estado local: auth + carrito invitado) │
│   └── React Router 7  (SPA routing)                          │
└────────────────────────┬─────────────────────────────────────┘
                         │ HTTPS  (Bearer JWT)
                         ▼
┌──────────────────────────────────────────────────────────────┐
│                     BACKEND (Django 6)                        │
│                                                               │
│   Django REST Framework                                       │
│   ├── apps/users     — Auth JWT (email-first, SimpleJWT)      │
│   ├── apps/catalog   — Productos y categorías (read-only pub) │
│   ├── apps/cart      — Carrito por usuario + merge invitado   │
│   ├── apps/orders    — Checkout Stripe + webhooks             │
│   └── apps/dashboard — CRUD admin + KPIs (is_staff only)     │
│                                                               │
│   Almacenamiento: SQLite (dev) / PostgreSQL (prod)            │
│   Imágenes:       filesystem (dev) / Cloudinary (prod)        │
│   Estáticos:      WhiteNoise                                  │
└──────────────┬────────────────────────────┬──────────────────┘
               │                            │
               ▼                            ▼
     ┌──────────────────┐       ┌───────────────────────┐
     │  Base de datos   │       │   Stripe API           │
     │  PostgreSQL /    │       │   Checkout Sessions    │
     │  SQLite          │       │   Webhooks             │
     └──────────────────┘       └───────────────────────┘
```

---

## Backend — estructura de apps

Cada app Django es independiente y sigue la estructura estándar: `models → serializers → views → urls`.

### `apps/users`
- Modelo `User` que extiende `AbstractUser` sin campo `username` — el login es por email.
- Vistas: `RegisterView`, `LoginView`, `MeView` + rotación de tokens con blacklist.

### `apps/catalog`
- Modelos: `Category` (árbol plano con `parent` FK a sí misma) y `Product` + `ProductImage`.
- Solo lectura pública (`ReadOnlyModelViewSet`). Filtrado por categoría, precio y búsqueda de texto.
- Slugs auto-generados y únicos en `save()`.

### `apps/cart`
- Modelo `Cart` (1 por usuario, creado lazy) con `CartItem`.
- `CartMergeView`: al hacer login, el frontend envía los items del `localStorage` y el servidor los fusiona sin duplicar.
- La cantidad se cap automáticamente al stock disponible.

### `apps/orders`
- Flujo de checkout:
  1. `POST /api/checkout/session/` crea la `Order` desde el carrito y, si Stripe está configurado, devuelve una URL de Stripe Checkout.
  2. Stripe redirige al usuario a `/checkout/success` o `/checkout/cancel`.
  3. `POST /api/webhooks/stripe/` recibe el evento `checkout.session.completed` y marca la orden como `paid`.
- `OrderItem` guarda un snapshot de `product_name` y `unit_price` para preservar el histórico aunque el producto cambie.
- Modo demo (sin `STRIPE_SECRET_KEY` y con `DEBUG=True`): la orden se marca `paid` directamente. Con `DEBUG=False` el checkout responde 503.

### `apps/dashboard`
- Acceso exclusivo a `is_staff=True`.
- `AdminProductViewSet` / `AdminCategoryViewSet` / `AdminOrderViewSet`: CRUD completo.
- `dashboard_stats`: agrega ingresos, conteos y top-5 productos usando ORM annotations.

---

## Frontend — estructura de capas

```
src/
├── api/          # Una función por recurso, todas usan el cliente Axios centralizado
│   ├── client.ts   ← interceptor que inyecta el Bearer token desde Zustand
│   ├── auth.ts
│   ├── catalog.ts
│   ├── cart.ts
│   ├── orders.ts
│   └── admin.ts
│
├── store/        # Estado global (Zustand)
│   ├── auth.ts     ← usuario, access/refresh tokens, helpers login/logout
│   └── guestCart.ts← carrito de invitado en localStorage
│
├── pages/        # Componentes de página, uno por ruta
│   ├── HomePage, CatalogPage, ProductDetailPage
│   ├── CartPage, CheckoutPage, CheckoutSuccessPage, CheckoutCancelPage
│   ├── LoginPage, RegisterPage, AccountPage
│   └── admin/  AdminDashboard, AdminProducts, AdminOrders
│
├── components/   # Componentes reutilizables y guardias de ruta
│   ├── ProtectedRoute.tsx  ← redirige a /login si no hay sesión
│   └── AdminRoute.tsx      ← redirige si no es is_staff
│
└── types/        # Interfaces TypeScript por dominio (catalog, cart, order, auth, admin)
```

### Flujo de autenticación

```
Login ──► POST /api/auth/login/ ──► { access, refresh }
              │
              ▼
         Zustand auth store  ──► localStorage
              │
              ▼
         client.ts interceptor ──► Authorization: Bearer <access>
              │
              ▼
         TanStack Query cachea respuestas autenticadas
```

### Flujo del carrito (invitado → autenticado)

```
Sin sesión:  items en Zustand (guestCart) ──► localStorage
                   │
            usuario hace login
                   │
                   ▼
            POST /api/cart/merge/ ──► server fusiona items
                   │
                   ▼
            guestCart.clear() + TanStack Query invalida /cart/
```

---

## Decisiones de diseño

| Decisión | Razón |
|---|---|
| Email como username | Más natural para e-commerce; evita gestionar dos campos de identidad |
| JWT con blacklist en logout | El refresh queda inválido inmediatamente en lugar de esperar su expiración |
| Carrito en servidor (no solo localStorage) | Persiste entre dispositivos y sesiones; el merge permite UX de invitado sin perder items |
| Snapshot de precio en OrderItem | Un cambio de precio futuro no altera el histórico de ventas |
| Modo demo sin Stripe | Permite probar el flujo completo de checkout en dev sin credenciales de pago |
| SQLite en dev / PostgreSQL en prod | Cero configuración local; `DATABASE_URL` activa Postgres automáticamente vía `django-environ` |
| Cloudinary opcional | Si `CLOUDINARY_URL` no está seteada, usa filesystem local — sin errores en dev |
