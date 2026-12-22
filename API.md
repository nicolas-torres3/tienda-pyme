# API Reference — Tienda Pyme

Base URL: ``

Documentación interactiva (Swagger UI): ``
Schema OpenAPI: `GET /api/schema/`

---

## Autenticación

La API usa **JWT Bearer tokens**. Los tokens se obtienen en `/api/auth/login/` y se envían en cada petición protegida:

```
Authorization: Bearer <access_token>
```

- Access token: válido **15 minutos**
- Refresh token: válido **7 días** (rotación automática + blacklist)

---

## Endpoints

### Utilidades

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `GET` | `/api/ping/` | No | Health check — devuelve `{"status":"ok"}` |

---

### Auth · `/api/auth/`

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `POST` | `/api/auth/register/` | No | Crea una cuenta nueva |
| `POST` | `/api/auth/login/` | No | Login — devuelve `access` + `refresh` |
| `POST` | `/api/auth/refresh/` | No | Renueva el access token con el refresh |
| `POST` | `/api/auth/logout/` | Sí | Blacklistea el refresh token |
| `GET` | `/api/auth/me/` | Sí | Devuelve el perfil del usuario autenticado |

**`POST /api/auth/register/`**
```json
// Request
{ "email": "usuario@ejemplo.com", "password": "secreto123", "first_name": "Ana" }

// Response 201
{ "id": 1, "email": "usuario@ejemplo.com", "first_name": "Ana" }
```

**`POST /api/auth/login/`**
```json
// Request
{ "email": "usuario@ejemplo.com", "password": "secreto123" }

// Response 200
{ "access": "eyJ...", "refresh": "eyJ..." }
```

---

### Catálogo · Productos

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `GET` | `/api/products/` | No | Lista paginada de productos activos |
| `GET` | `/api/products/:slug/` | No | Detalle de un producto |

**Parámetros de filtrado (`GET /api/products/`)**

| Parámetro | Tipo | Descripción |
|---|---|---|
| `search` | string | Busca en nombre y descripción |
| `category` | slug | Filtra por slug de categoría |
| `min_price` | número | Precio mínimo |
| `max_price` | número | Precio máximo |
| `ordering` | string | `price`, `-price`, `created_at`, `name` |
| `page` | número | Página (tamaño: 12) |

**Respuesta de lista**
```json
{
  "count": 45,
  "next": "http://localhost:8000/api/products/?page=2",
  "previous": null,
  "results": [
    {
      "id": 1,
      "name": "Camiseta básica",
      "slug": "camiseta-basica",
      "price": "9990",
      "compare_at_price": "14990",
      "category": { "id": 2, "name": "Ropa", "slug": "ropa" },
      "sku": "CAM-001",
      "stock": 15,
      "in_stock": true,
      "images": [{ "image": "/media/products/...", "alt_text": "", "order": 0 }]
    }
  ]
}
```

---

### Catálogo · Categorías

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `GET` | `/api/categories/` | No | Lista todas las categorías activas |
| `GET` | `/api/categories/:slug/` | No | Detalle de una categoría |

---

### Carrito

Todos los endpoints de carrito requieren autenticación. Para usuarios invitados, el carrito se guarda en `localStorage` (Zustand) y se fusiona al hacer login vía `/api/cart/merge/`.

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `GET` | `/api/cart/` | Sí | Obtiene el carrito del usuario |
| `POST` | `/api/cart/items/` | Sí | Agrega un ítem al carrito |
| `PATCH` | `/api/cart/items/:id/` | Sí | Actualiza la cantidad de un ítem |
| `DELETE` | `/api/cart/items/:id/` | Sí | Elimina un ítem del carrito |
| `POST` | `/api/cart/merge/` | Sí | Fusiona items del carrito invitado |

**`POST /api/cart/items/`**
```json
// Request
{ "product": 5, "quantity": 2 }

// Response 201 — devuelve el carrito completo actualizado
```

**`POST /api/cart/merge/`**
```json
// Request — array con los items del localStorage
{ "items": [{ "product": 5, "quantity": 2 }, { "product": 12, "quantity": 1 }] }
```

> La cantidad se cap automáticamente al stock disponible del producto.

---

### Checkout y Órdenes

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| `POST` | `/api/checkout/session/` | Sí | Crea orden + sesión Stripe Checkout |
| `POST` | `/api/webhooks/stripe/` | No* | Webhook de Stripe (firma HMAC) |
| `GET` | `/api/orders/` | Sí | Historial de órdenes del usuario |
| `GET` | `/api/orders/:id/` | Sí | Detalle de una orden |

**`POST /api/checkout/session/`**
```json
// Request
{
  "shipping_name": "Ana García",
  "shipping_address": "Calle Falsa 123",
  "shipping_city": "Santiago",
  "shipping_region": "RM",
  "shipping_phone": "+56912345678"
}

// Response 200 — con Stripe configurado
{ "mode": "stripe", "order_id": 7, "checkout_url": "https://checkout.stripe.com/..." }

// Response 200 — sin STRIPE_SECRET_KEY y con DEBUG=True (modo demo). Con DEBUG=False responde 503
{ "mode": "demo", "order_id": 7, "checkout_url": "http://localhost:5173/checkout/success?order=7" }
```

**Estados de orden**: `pending` → `paid` → `shipped` → `delivered` (también `cancelled`)

*El webhook no requiere JWT pero valida la firma `Stripe-Signature`. Sin `STRIPE_WEBHOOK_SECRET` responde 503.

---

### Panel Admin

Todos los endpoints admin requieren `is_staff=True`.

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/admin/dashboard/stats/` | KPIs: ingresos, órdenes, stock bajo, top productos, ventas por día |
| `GET/POST` | `/api/admin/products/` | Listar / crear productos |
| `GET/PUT/PATCH/DELETE` | `/api/admin/products/:id/` | CRUD completo de producto |
| `GET/POST` | `/api/admin/categories/` | Listar / crear categorías |
| `GET/PUT/PATCH/DELETE` | `/api/admin/categories/:id/` | CRUD completo de categoría |
| `GET` | `/api/admin/orders/` | Listar todas las órdenes |
| `GET/PATCH` | `/api/admin/orders/:id/` | Ver / actualizar estado de orden |

**`GET /api/admin/dashboard/stats/`**
```json
{
  "revenue": 1250000,
  "orders_total": 48,
  "orders_paid": 35,
  "products_active": 22,
  "low_stock": 3,
  "top_products": [
    { "product_name": "Camiseta básica", "qty": 18, "revenue": 179820 }
  ],
  "sales_by_day": [
    { "day": "2026-06-01", "total": 49950, "count": 5 }
  ]
}
```

---

## Códigos de error comunes

| Código | Significado |
|---|---|
| `400` | Datos de entrada inválidos — revisar el cuerpo del error |
| `401` | Token ausente o expirado |
| `403` | Sin permisos (p. ej. acceder a `/admin/` sin `is_staff`) |
| `404` | Recurso no encontrado |
| `405` | Método HTTP no permitido |
