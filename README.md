# Tienda Pyme

> Plataforma de e-commerce fullstack para pequeñas empresas — catálogo, carrito, checkout con Stripe y panel de administración.

![Python](https://img.shields.io/badge/Python-3.12-blue?logo=python) ![Django](https://img.shields.io/badge/Django-6.0-green?logo=django) ![React](https://img.shields.io/badge/React-19-61DAFB?logo=react) ![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript) ![Estado](https://img.shields.io/badge/estado-en%20desarrollo-yellow)

---

## ¿Qué es esto?

Tienda Pyme es una aplicación web de e-commerce diseñada como proyecto digital. El backend expone una API REST con Django REST Framework; el frontend es una SPA React con TypeScript. Incluye autenticación JWT, carrito persistente (con soporte para invitados), checkout real con Stripe y un panel admin privado con estadísticas de ventas.

## Tecnologías

- **Backend:** Django 6 + Django REST Framework 3.17 + SimpleJWT
- **Base de datos:** SQLite (desarrollo) / PostgreSQL (producción)
- **Almacenamiento de imágenes:** Sistema de archivos local / Cloudinary (producción)
- **Pagos:** Stripe Checkout Sessions + webhooks
- **Frontend:** React 19 + TypeScript + Vite 8
- **Estado del cliente:** Zustand · TanStack Query
- **Estilos:** Tailwind CSS 4
- **Deploy:** Render/Railway (backend) + Vercel (frontend)

## Prerequisitos

- Python 3.11+
- Node.js 18+
- (Opcional para producción) cuenta de PostgreSQL, Cloudinary y Stripe

## Instalación

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows
# source .venv/bin/activate     # Linux/Mac
pip install -r requirements.txt
cp .env.example .env            # ajustar variables — ver tabla más abajo
python manage.py migrate
python manage.py createsuperuser
python manage.py seed_catalog   # carga datos de ejemplo (opcional)
python manage.py runserver
```



### Frontend

```bash
cd frontend
npm install
# editar .env: VITE_API_URL=http://localhost:8000/api
npm run dev
```



## Variables de entorno

### Backend (`backend/.env`)

| Variable | Descripción | Default / Ejemplo |
|---|---|---|
| `SECRET_KEY` | Clave secreta de Django | obligatoria con `DEBUG=False`; el comando para generarla está en `.env.example` |
| `DEBUG` | Modo debug | `True` (dev) / `False` (prod) |
| `ALLOWED_HOSTS` | Hosts permitidos | `localhost,127.0.0.1` |
| `DATABASE_URL` | Conexión a PostgreSQL | vacío → usa SQLite |
| `CORS_ALLOWED_ORIGINS` | Orígenes CORS del frontend | `http://localhost:5173` |
| `STRIPE_SECRET_KEY` | Clave secreta Stripe (test/prod) | `sk_test_...` |
| `STRIPE_PUBLISHABLE_KEY` | Clave pública Stripe | `pk_test_...` |
| `STRIPE_WEBHOOK_SECRET` | Secreto del webhook Stripe; sin él no se confirma ningún pago | `whsec_...` |
| `NUM_PROXIES` | Proxies de confianza delante de la app (límite de intentos por IP) | `0` (dev) / `1` (prod) |
| `FRONTEND_URL` | URL del frontend (redirect post-pago) | `http://localhost:5173` |
| `CLOUDINARY_URL` | URL de Cloudinary (opcional) | `cloudinary://key:secret@cloud` |

### Frontend (`frontend/.env`)

| Variable | Descripción | Ejemplo |
|---|---|---|
| `VITE_API_URL` | URL base de la API | `http://localhost:8000/api` |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Clave pública Stripe | `pk_test_...` |

## Estructura del proyecto

```
tienda-pyme/
├── backend/
│   ├── apps/
│   │   ├── catalog/       # Productos y categorías
│   │   ├── cart/          # Carrito (usuario + invitado con merge)
│   │   ├── orders/        # Órdenes, checkout Stripe y webhooks
│   │   ├── users/         # Auth JWT personalizada (email sin username)
│   │   └── dashboard/     # Endpoints admin + estadísticas
│   ├── config/            # Settings, URLs raíz, ASGI/WSGI
│   ├── requirements.txt
│   └── build.sh           # Script de deploy (Render/Railway)
└── frontend/
    ├── src/
    │   ├── api/           # Clientes Axios por recurso
    │   ├── components/    # Navbar, Footer, ProductCard, rutas protegidas
    │   ├── pages/         # Páginas públicas + admin
    │   ├── store/         # Zustand: auth y carrito invitado
    │   ├── hooks/         # useCart
    │   ├── types/         # Tipos TypeScript por dominio
    │   └── lib/           # Utilidades (formato de precio, etc.)
    └── vercel.json        # Rewrite SPA para Vercel
```

## Scripts disponibles

### Backend

| Comando | Descripción |
|---|---|
| `python manage.py runserver` | Servidor de desarrollo |
| `python manage.py migrate` | Aplica migraciones |
| `python manage.py seed_catalog` | Carga productos de ejemplo |
| `python manage.py test` | Ejecuta la suite de tests |
| `gunicorn config.wsgi` | Servidor WSGI para producción |

### Frontend

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo con HMR |
| `npm run build` | Compila TypeScript + empaqueta con Vite |
| `npm run preview` | Previsualiza el build de producción |
| `npm run lint` | Verifica estilo con ESLint |

## API (resumen)

La documentación interactiva completa está en `http://localhost:8000/api/docs/` (Swagger UI).

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/api/products/` | Lista de productos (paginado, filtrable) |
| `GET` | `/api/products/:slug/` | Detalle de producto |
| `GET` | `/api/categories/` | Árbol de categorías |
| `POST` | `/api/auth/register/` | Registro de usuario |
| `POST` | `/api/auth/login/` | Login → devuelve access + refresh |
| `POST` | `/api/auth/refresh/` | Renueva access token |
| `GET/POST` | `/api/cart/` | Carrito del usuario autenticado |
| `POST` | `/api/cart/merge/` | Fusiona carrito invitado al hacer login |
| `POST` | `/api/checkout/session/` | Crea sesión Stripe Checkout |
| `POST` | `/api/webhooks/stripe/` | Webhook de Stripe (confirma pago) |
| `GET` | `/api/orders/` | Historial de órdenes del usuario |

Ver [API.md](API.md) para la referencia completa.

## Deploy

### Backend (Render / Railway)

1. Apuntar el **build command** a `bash build.sh` desde la carpeta `backend/`.
2. Configurar las variables de entorno de producción (ver tabla).
3. `build.sh` ejecuta `pip install`, `collectstatic` y `migrate` automáticamente.

### Frontend (Vercel)

1. Importar el directorio `frontend/` como proyecto Vercel.
2. Configurar `VITE_API_URL` con la URL del backend desplegado.
3. `vercel.json` ya incluye el rewrite necesario para la SPA.

