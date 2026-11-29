# Mueblería Hermanos Jota (Full Stack)

E-commerce de muebles artesanales desarrollado como proyecto del curso Full Stack Developer (ITBA). La aplicación cuenta con una arquitectura desacoplada compuesta por una API REST en Node.js/Express con MongoDB y un cliente dinámico construido en React.

En los Sprints 7 y 8 la API incorporó usuarios con autenticación (JWT), roles, pedidos asociados al usuario y una API completamente en español como solicita la consigna.

## Integrantes

- Styezen, Danilo Juan Gabriel
- Alonso Chaves Santino Esteban
- Giménez Lucas Nicolás
- Gonzalo Ezequiel Meriño

## Descripción

El backend administra el catálogo, las categorías, los usuarios y los pedidos a través de endpoints RESTful con validaciones y manejo centralizado de errores. El frontend en React consume estos servicios de forma asíncrona para ofrecer una experiencia interactiva de navegación y gestión del carrito de compras.

## Arquitectura

```
Navegador ── React SPA (Vercel)
   │   fetch + Authorization: Bearer <JWT>
   ▼
API REST ── Node.js + Express (Render)  →  /api/...
   │   Mongoose
   ▼
MongoDB Atlas
```

- **Frontend:** SPA con React Router. El estado global vive en dos contextos (`AuthContext` para la sesión y `CartContext` para el carrito) y todas las llamadas a la API pasan por una única capa, `services/api.js`, que agrega el token a cada pedido y cierra la sesión si el servidor responde 401.
- **Backend:** cada pedido HTTP pasa por `routes` → middlewares (`authenticate` verifica el JWT y `adminOnly` exige el rol) → `controllers` → `models` (Mongoose). Los errores se resuelven en un único manejador central que responde `{ "error": "mensaje" }`.
- **Seguridad:** las contraseñas se guardan con bcrypt, la sesión es un JWT firmado con `JWT_SECRET` y la autorización siempre se valida en el servidor: ocultar opciones en la interfaz es solo comodidad.
- **Compra:** el carrito vive en el frontend. Al finalizar, el cliente envía solo `productoId` y `cantidad`; el servidor toma los precios de la base, descuenta el stock en una transacción y guarda el pedido a nombre del usuario del token.

## Capturas de pantalla

| Inicio | Panel de administración |
| --- | --- |
| ![Inicio](docs/capturas/inicio.jpg) | ![Panel de administración: pedidos](docs/capturas/admin-pedidos.jpg) |

## Estado del proyecto

- **Backend:** completo según la consigna de los Sprints 7 y 8 (registro, login, JWT, rutas protegidas, roles y pedidos). Todo el contrato de la API está en español.
- **Frontend:** completo según la consigna de los Sprints 7 y 8. Consume el contrato en español de la API (`/api/productos` y compañía, campos en español), maneja la sesión con JWT y Context API (autenticación y carrito), protege rutas con React Router, envía el header `Authorization: Bearer <token>`, permite finalizar la compra y tiene un panel de administración de productos y categorías.

## Funcionalidades

- **API REST modular** con rutas, controladores, modelos y middlewares.
- **Autenticación con JWT:** las contraseñas se guardan hasheadas con bcrypt y el login devuelve un token firmado.
- **Middleware de autenticación** que verifica el header `Authorization: Bearer <token>` y carga al usuario de la sesión.
- **Roles:** `cliente` (por defecto) y `admin`. Solo los admins pueden crear, editar y borrar productos y categorías.
- **Pedidos a nombre del usuario:** el servidor calcula el total con los precios reales de la base, descuenta el stock dentro de una transacción de MongoDB (si algún producto no tiene stock, no se modifica nada) y cada usuario ve únicamente sus pedidos.
- **Totales sin errores de punto flotante:** los importes se calculan en centavos.
- **Categorías** como referencia desde los productos, con filtro por categoría.
- **Manejo global de errores** con respuestas JSON uniformes `{ "error": "mensaje en español" }`.
- **Middleware de logging** para solicitudes HTTP.
- **CORS** habilitado para que el frontend, desplegado en otro dominio, consuma la API.
- **Frontend en React:**
  - Catálogo con filtro por categoría, búsqueda, orden y detalle de producto. Si un producto no tiene imagen (o no carga), se muestra una imagen de reemplazo.
  - Registro, login y logout. El JWT se guarda en `localStorage`, la sesión se revalida al recargar y se cierra sola si el servidor responde 401 (token vencido).
  - Estado global con Context API: `AuthContext` (usuario, rol, login, registro, logout) y `CartContext` (items y cantidades).
  - Carrito persistente en `localStorage`: al cargar se sincroniza con el catálogo (actualiza precios y descarta productos que ya no existen) y se vacía al cerrar sesión o al completar un pedido.
  - "Finalizar compra" solo funciona con sesión iniciada; si no la hay, redirige a `/login` y vuelve al carrito. El pedido se envía con el JWT y el servidor lo asocia al usuario.
  - Rutas protegidas: `ProtectedRoute` (`/perfil`, `/mis-pedidos`), `AdminRoute` (`/admin/*`) y `GuestRoute` (`/login` y `/registro` redirigen si ya hay sesión). La interfaz oculta opciones según el rol, pero la autorización real la aplica siempre el backend.
  - Panel de administración: alta, edición y baja de productos (con opción de marcarlos como destacados del inicio) y de categorías, y listado de pedidos de todos los clientes (nombre, email, productos, total y estado) con filtro por estado, búsqueda y cambio de estado.
  - Formulario de contacto, menú responsive y diseño Mobile-First.

## Tecnologías

- **Backend:** Node.js 22, Express 5, Mongoose 9, bcrypt, jsonwebtoken, CORS. Tests con el runner nativo de Node (`node:test`)
- **Frontend:** React 19, React Router 7, Vite, Context API, [Lenis](https://lenis.darkroom.engineering) (scroll suave), ESLint, JavaScript (ES6+) y CSS3 (Variables, Flexbox, Grid)
- **Tipografías:** Newsreader y Manrope (Google Fonts)
- **Imágenes:** fotos de producto en `client/public/productos/` y fotos de ambiente de Unsplash
- **Persistencia:** MongoDB Atlas
- **Despliegue:** Render (API), Vercel (frontend)
- **Control de Versiones:** Git y GitHub

## Despliegue

- **Frontend:** [muebleria-hermanos-jota-shop.vercel.app](https://muebleria-hermanos-jota-shop.vercel.app) — desplegado en Vercel con reescrituras configuradas en `client/vercel.json` para que las rutas de React funcionen al refrescar.
- **Backend:** [e-commerce-muebleria-hermanos-jota-vutq.onrender.com](https://e-commerce-muebleria-hermanos-jota-vutq.onrender.com/api) — API desplegada en Render. La variable `VITE_API_URL` del frontend apunta a `https://e-commerce-muebleria-hermanos-jota-vutq.onrender.com/api`. En Render hay que cargar `MONGO_URI` y `JWT_SECRET` como variables de entorno (nunca en el código). El plan gratuito se "duerme" tras un rato sin uso, así que la primera respuesta puede tardar unos segundos.
- **Base de datos:** MongoDB Atlas.
- **Legacy Project:** [muebleria-hermanos-jota-legacy](https://e-commerce-muebleria-hermanos-jota-peach.vercel.app/) — sitio web legacy de los sprint 1, 2, 3 y 4.

## API

Todas las rutas cuelgan de `/api`. Los cuerpos se envían y reciben en JSON (`Content-Type: application/json`).

### Endpoints

| Método | Ruta | Acceso | Descripción |
| --- | --- | --- | --- |
| GET | `/api` | Público | Información de la API y lista de endpoints |
| GET | `/api/productos` | Público | Listado de productos. Admite `?categoriaId=<id>` |
| GET | `/api/productos/:id` | Público | Detalle de un producto |
| POST | `/api/productos` | Admin | Crear un producto |
| PUT | `/api/productos/:id` | Admin | Actualizar un producto |
| DELETE | `/api/productos/:id` | Admin | Eliminar un producto |
| GET | `/api/categorias` | Público | Listado de categorías, ordenado por nombre |
| POST | `/api/categorias` | Admin | Crear una categoría |
| PUT | `/api/categorias/:id` | Admin | Renombrar una categoría |
| DELETE | `/api/categorias/:id` | Admin | Eliminar una categoría (409 si tiene productos) |
| POST | `/api/usuarios/registro` | Público | Registrar un usuario (siempre como `cliente`) |
| POST | `/api/usuarios/login` | Público | Iniciar sesión y obtener el JWT |
| GET | `/api/usuarios/perfil` | Autenticado | Datos del usuario de la sesión |
| POST | `/api/pedidos` | Autenticado | Crear un pedido a nombre del usuario |
| GET | `/api/pedidos` | Autenticado | Pedidos del usuario, del más reciente al más antiguo |
| GET | `/api/pedidos/:id` | Autenticado | Un pedido del usuario |
| GET | `/api/pedidos/todos` | Admin | Pedidos de todos los usuarios, con el nombre y el email del cliente. Admite `?estado=` |
| PUT | `/api/pedidos/:id/estado` | Admin | Cambiar el estado de un pedido |

**Autenticado** significa enviar el header `Authorization: Bearer <token>`. **Admin** es un usuario autenticado con `rol: "admin"`.

### Campos

**Producto**

| Campo | Tipo | Notas |
| --- | --- | --- |
| `nombre` | String | Obligatorio |
| `precio` | Number | Obligatorio, no negativo |
| `categoriaId` | ObjectId | Opcional: un producto puede no tener categoría. Si viene, debe ser una categoría existente; las lecturas devuelven `{ _id, nombre }` |
| `destacado` | Boolean | Por defecto `false`. Los productos marcados aparecen primero en "Destacados" del inicio |
| `imagenUrl` | String | Opcional. Sin imagen, el frontend muestra una imagen de reemplazo |
| `descripcion` | String | Opcional |
| `especificaciones` | Objeto | `material`, `dimensiones`, `acabado`, `peso` (todos opcionales) |
| `stock` | Number | Por defecto `0`, no negativo |
| `creadoEn`, `actualizadoEn` | Fecha | Los completa el servidor |

**Categoría:** `nombre` (obligatorio y único). Una categoría solo se puede eliminar si ningún producto la usa.

**Usuario**

| Campo | Tipo | Notas |
| --- | --- | --- |
| `nombre` | String | Obligatorio |
| `email` | String | Obligatorio y único |
| `contrasena` | String | Obligatoria, mínimo 6 caracteres. Se guarda hasheada con bcrypt y nunca se devuelve |
| `rol` | String | `cliente` (por defecto) o `admin`. Quien se registra es siempre `cliente`: si el cuerpo del registro trae un `rol`, se ignora. Para tener un admin hay que registrar la cuenta normalmente y promoverla desde la terminal con `npm run admin -- <email>` |

**Pedido:** `usuarioId`, `items` (`productoId`, `nombre`, `precio`, `cantidad`; nombre y precio son una copia del producto al momento de la compra), `total`, `estado` (`pendiente`, `pagado`, `enviado`, `entregado` o `cancelado`) y `creadoEn` / `actualizadoEn`.

### Autenticación

1. `POST /api/usuarios/registro`

   ```json
   { "nombre": "Ana", "email": "ana@ejemplo.com", "contrasena": "secreto123" }
   ```

2. `POST /api/usuarios/login`

   ```json
   { "email": "ana@ejemplo.com", "contrasena": "secreto123" }
   ```

   Responde `{ "token": "...", "usuario": { ... } }`. El frontend guarda el token y lo envía en cada pedido protegido con `Authorization: Bearer <token>`. El token vence según `JWT_EXPIRES_IN` (7 días por defecto).

3. Crear un pedido (el carrito vive en el frontend; al confirmar se envía así):

   ```json
   { "items": [{ "productoId": "<_id del producto>", "cantidad": 2 }] }
   ```

   El servidor ignora cualquier precio o total enviado por el cliente.

### Códigos de respuesta y errores

Los errores siempre tienen la forma `{ "error": "mensaje en español" }`.

| Código | Cuándo |
| --- | --- |
| 200 / 201 | Operación correcta / recurso creado |
| 400 | Datos inválidos, id mal formado, JSON inválido, categoría inexistente, stock insuficiente |
| 401 | Falta el token, es inválido o venció, o las credenciales son incorrectas |
| 403 | El usuario está autenticado pero no es admin |
| 404 | Un id con formato válido que no existe, o una ruta inexistente |
| 409 | Valor duplicado (email o nombre de categoría ya registrado) o categoría que todavía tiene productos |
| 500 | Error inesperado del servidor |

### Roles

| Acción | Sin sesión | `cliente` | `admin` |
| --- | --- | --- | --- |
| Ver productos y categorías | Sí | Sí | Sí |
| Registrarse e iniciar sesión | Sí | Sí | Sí |
| Ver su perfil, crear pedidos y ver los propios | No | Sí | Sí |
| Ver los pedidos de todos los clientes y cambiar su estado | No | No | Sí |
| Crear, editar y borrar productos | No | No | Sí |
| Crear, renombrar y borrar categorías | No | No | Sí |

Nadie puede volverse admin desde la API. Se promueve a un usuario ya registrado desde la terminal con `npm run admin -- <email>`.

## Rutas del frontend

| Ruta | Acceso | Descripción |
| --- | --- | --- |
| `/` | Público | Inicio |
| `/productos` | Público | Catálogo (admite `?categoria=<id>`) |
| `/productos/:id` | Público | Detalle de un producto |
| `/carrito` | Público | Carrito; para finalizar la compra se requiere sesión |
| `/contacto` | Público | Formulario de contacto |
| `/login` y `/registro` | Solo sin sesión | Iniciar sesión y crear cuenta |
| `/perfil` | Autenticado | Datos del usuario |
| `/mis-pedidos` | Autenticado | Historial de pedidos del usuario |
| `/admin` | Admin | Administrar productos |
| `/admin/crear-producto` y `/admin/editar-producto/:id` | Admin | Alta y edición de productos |
| `/admin/categorias` | Admin | Alta, edición y baja de categorías |
| `/admin/pedidos` | Admin | Pedidos de todos los clientes: quién compró, qué, cuánto y su estado |

## Variables de entorno

**Backend** — copiar `backend/.env.example` a `backend/.env`:

```
PORT=3000
MONGO_URI=<cadena de conexión de MongoDB>
JWT_SECRET=<cadena larga y aleatoria>
JWT_EXPIRES_IN=7d
```

`JWT_SECRET` es obligatorio: sin él el servidor no arranca. Se puede generar con `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. Para `JWT_EXPIRES_IN` se aceptan valores como `7d`, `2h` o `3600` (segundos).

**Frontend** — crear `client/.env`:

```
VITE_API_URL=http://localhost:3000/api
```

En Vercel, `VITE_API_URL` debe apuntar a la URL pública de Render y terminar en `/api`.

## Ejecución local

```bash
# 1. Backend (puerto 3000)
cd backend
npm install
npm run seed      # opcional: carga las categorías y los 11 productos de ejemplo (borra los existentes)
npm run dev

# 2. Frontend (puerto 5173)
cd client
npm install
npm run dev
```

### Scripts del backend

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor con recarga automática |
| `npm start` | Servidor para producción |
| `npm run seed` | Borra productos y categorías y carga los de `data/products.json` |
| `npm run admin -- <email>` | Convierte en admin a un usuario ya registrado |
| `npm run migrate` | Migra una base creada con la versión anterior (colecciones y campos en inglés) a colecciones y campos en español |
| `npm test` | Corre los tests contra la API (ver más abajo) |

### Base de datos creada con la versión anterior

Si la base ya tenía datos con colecciones o campos en inglés (`products`, `users`, `name`, `price`, `role`, etc.), hay que correr una vez `npm run migrate` antes de levantar la API. El script:

- renombra las colecciones (`products` → `productos`, `categories` → `categorias`, `users` → `usuarios`, `orders` → `pedidos`) y elimina las que hayan quedado vacías con el nombre nuevo; si alguna ya tiene datos, se detiene sin modificar nada;
- renombra los campos de cada documento y convierte el rol `customer` en `cliente`;
- elimina los índices viejos que impedirían crear categorías nuevas.

Es seguro volver a correrlo, y una base nueva no lo necesita. Conviene hacer un backup antes de correrlo en producción.

### Tests

Los tests de `backend/tests/` prueban la API real, por eso necesitan el servidor encendido y una base con el seed cargado:

```bash
npm run seed
npm run dev        # en una terminal
npm test           # en otra
```

Los tests crean usuarios, productos y categorías de prueba, así que conviene apuntar `MONGO_URI` a una base de desarrollo y no a la de producción. Los pedidos usan transacciones, que requieren un cluster de MongoDB Atlas o un replica set.

## Estructura del proyecto

```
muebleria-jota/                        # Web: https://muebleria-hermanos-jota-shop.vercel.app
├── backend/                           # Servidor REST API (Node.js/Express)
│   ├── controllers/                   # Lógica de los endpoints (productos, categorías, auth, pedidos)
│   ├── data/                          # products.json: datos de ejemplo para el seed
│   ├── docs/                          # Especificaciones (spec-categorias.md)
│   ├── middlewares/                   # Logger, autenticación JWT, control de admin, body
│   ├── models/                        # Schemas de Mongoose (products, categories, users, orders)
│   ├── routes/                        # Definición de rutas
│   ├── scripts/                       # make-admin.js y migrate.js
│   ├── tests/                         # Tests de contrato, autenticación y pedidos (+ helpers)
│   ├── utils/                         # Validaciones, errores HTTP y cálculo de importes
│   ├── app.js                         # Express + manejo global de errores
│   ├── db.js                          # Conexión a MongoDB
│   ├── seed.js                        # Carga inicial de categorías y productos
│   └── package.json
│
├── client/                            # SPA Frontend (React + Vite)
│   ├── public/
│   │   ├── productos/                 # Fotos de producto (.webp)
│   │   ├── logo.svg                   # Logo y favicon
│   │   └── favicon.svg, icons.svg
│   ├── src/
│   │   ├── assets/                    # Imágenes del proyecto
│   │   ├── components/                # Navbar, Footer, Logo, Select, ProductList, ProductCard,
│   │   │                              # ProductDetail, ProductImage, Cart, ContactForm, AdminTabs
│   │   │                              # y las rutas protegidas (ProtectedRoute, AdminRoute, GuestRoute)
│   │   ├── context/                   # AuthContext/AuthProvider y CartContext/CartProvider
│   │   ├── hooks/                     # useProducts, useForm
│   │   ├── pages/                     # Home, Login, Register, Profile, Orders, Admin,
│   │   │                              # AdminCategories y ProductFormPage
│   │   ├── services/                  # api.js: capa de consumo de la API (incluye el header Authorization)
│   │   ├── utils/                     # formatPrice, brand (datos de contacto) e images
│   │   ├── App.jsx                    # Definición de rutas
│   │   ├── index.css                  # Estilos globales
│   │   └── main.jsx                   # Punto de entrada: BrowserRouter > AuthProvider > CartProvider > App
│   ├── index.html
│   ├── vercel.json                    # Reescrituras para las rutas de React
│   └── package.json
│
├── docs/
│   └── capturas/                      # Capturas de pantalla usadas en este README
│
├── legacy/                    # Estructura cliente original HTML/JS (Sprints 1 y 2)
│   │                          # Web Legacy: https://e-commerce-muebleria-hermanos-jota-peach.vercel.app
│   ├── assets/
│   ├── data/
│   ├── scripts/
│   ├── styles/
│   ├── cart.html
│   ├── catalog.html
│   ├── contact.html
│   ├── index.html
│   └── product.html
│
└── README.md
```
