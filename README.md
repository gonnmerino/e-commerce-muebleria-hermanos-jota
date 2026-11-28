# Mueblería Hermanos Jota (Full Stack)

E-commerce de muebles artesanales desarrollado como proyecto del curso Full Stack Developer (ITBA). La aplicación cuenta con una arquitectura desacoplada compuesta por una API REST en Node.js/Express con MongoDB y un cliente dinámico construido en React.

En los Sprints 7 y 8 la API incorporó usuarios con autenticación (JWT), roles, pedidos asociados al usuario y una API completamente en español.

## Integrantes

- Styezen, Danilo Juan Gabriel
- Alonso Chaves Santino Esteban
- Giménez Lucas Nicolás
- Gonzalo Ezequiel Meriño

## Descripción

El backend administra el catálogo, las categorías, los usuarios y los pedidos a través de endpoints RESTful con validaciones y manejo centralizado de errores. El frontend en React consume estos servicios de forma asíncrona para ofrecer una experiencia interactiva de navegación y gestión del carrito de compras.

## Estado del proyecto

- **Backend:** completo según la consigna de los Sprints 7 y 8 (registro, login, JWT, rutas protegidas, roles y pedidos). Todo el contrato de la API está en español.
- **Frontend:** el cliente de `client/` todavía usa los endpoints y nombres de campos anteriores (`/products`, `name`, `price`, `image`, `description`). Hay que adaptarlo al contrato descripto en este documento: rutas `/api/productos` y compañía, campos en español y envío del header `Authorization`.

## Funcionalidades

- **API REST modular** con rutas, controladores, modelos y middlewares.
- **Autenticación con JWT:** las contraseñas se guardan hasheadas con bcrypt y el login devuelve un token firmado.
- **Middleware de autenticación** que verifica el header `Authorization: Bearer <token>` y carga al usuario de la sesión.
- **Roles:** `cliente` (por defecto) y `admin`. Solo los admins pueden crear, editar y borrar productos y crear categorías.
- **Pedidos a nombre del usuario:** el servidor calcula el total con los precios reales de la base, descuenta el stock dentro de una transacción de MongoDB (si algún producto no tiene stock, no se modifica nada) y cada usuario ve únicamente sus pedidos.
- **Totales sin errores de punto flotante:** los importes se calculan en centavos.
- **Categorías** como referencia desde los productos, con filtro por categoría.
- **Manejo global de errores** con respuestas JSON uniformes `{ "error": "mensaje en español" }`.
- **Middleware de logging** para solicitudes HTTP.
- **CORS** habilitado para que el frontend, desplegado en otro dominio, consuma la API.
- **Frontend en React:** catálogo con listado y detalle, ABM de productos desde un panel de administración, carrito de compras, formulario de contacto y diseño responsivo (Mobile-First).

## Tecnologías

- **Backend:** Node.js 22, Express 5, Mongoose 9, bcrypt, jsonwebtoken, CORS
- **Frontend:** React, React Router, Vite, JavaScript (ES6+), CSS3 (Variables, Flexbox, Grid)
- **Persistencia:** MongoDB Atlas
- **Despliegue:** Render (API), Vercel (frontend)
- **Control de Versiones:** Git y GitHub

## Despliegue

- **Frontend:** [muebleria-hermanos-jota-shop.vercel.app](https://muebleria-hermanos-jota-shop.vercel.app) — desplegado en Vercel con reescrituras configuradas en `client/vercel.json` para que las rutas de React funcionen al refrescar.
- **Backend:** API desplegada en [Render](https://render.com) — la variable `VITE_API_URL` del cliente apunta a la URL pública de este servicio. En Render hay que cargar `MONGO_URI` y `JWT_SECRET` como variables de entorno (nunca en el código).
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
| POST | `/api/usuarios/registro` | Público | Registrar un usuario (siempre como `cliente`) |
| POST | `/api/usuarios/login` | Público | Iniciar sesión y obtener el JWT |
| GET | `/api/usuarios/perfil` | Autenticado | Datos del usuario de la sesión |
| POST | `/api/pedidos` | Autenticado | Crear un pedido a nombre del usuario |
| GET | `/api/pedidos` | Autenticado | Pedidos del usuario, del más reciente al más antiguo |
| GET | `/api/pedidos/:id` | Autenticado | Un pedido del usuario |

**Autenticado** significa enviar el header `Authorization: Bearer <token>`. **Admin** es un usuario autenticado con `rol: "admin"`.

### Campos

**Producto**

| Campo | Tipo | Notas |
| --- | --- | --- |
| `nombre` | String | Obligatorio |
| `precio` | Number | Obligatorio, no negativo |
| `categoriaId` | ObjectId | Opcional. Referencia a una categoría existente; las lecturas devuelven `{ _id, nombre }` |
| `destacado` | Boolean | Por defecto `false` |
| `imagenUrl` | String | Opcional |
| `descripcion` | String | Opcional |
| `especificaciones` | Objeto | `material`, `dimensiones`, `acabado`, `peso` (todos opcionales) |
| `stock` | Number | Por defecto `0`, no negativo |
| `creadoEn`, `actualizadoEn` | Fecha | Los completa el servidor |

**Categoría:** `nombre` (obligatorio y único).

**Usuario:** `nombre`, `email` (único), `contrasena` (mínimo 6 caracteres; nunca se devuelve) y `rol` (`cliente` o `admin`; se ignora si viene en el registro).

**Pedido:** `usuarioId`, `items` (`productoId`, `nombre`, `precio`, `cantidad`; nombre y precio son una copia del producto al momento de la compra), `total`, `estado` (`pendiente`, `pagado`, `enviado`, `entregado` o `cancelado`) y `creadoEn` / `actualizadoEn`.

**Colecciones de MongoDB:** `productos`, `categorias`, `usuarios` y `pedidos`.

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
| 409 | Valor duplicado (email o nombre de categoría ya registrado) |
| 500 | Error inesperado del servidor |

### Roles

| Acción | Sin sesión | `cliente` | `admin` |
| --- | --- | --- | --- |
| Ver productos y categorías | Sí | Sí | Sí |
| Registrarse e iniciar sesión | Sí | Sí | Sí |
| Ver su perfil, crear pedidos y ver los propios | No | Sí | Sí |
| Crear, editar y borrar productos | No | No | Sí |
| Crear categorías | No | No | Sí |

Nadie puede volverse admin desde la API. Se promueve a un usuario ya registrado desde la terminal con `npm run admin -- <email>`.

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

## Ejecución local

```bash
# 1. Backend (puerto 3000)
cd backend
npm install
npm run seed      # opcional: carga categorías y productos de ejemplo (borra los existentes)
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
│   ├── data/                          # Datos de ejemplo para el seed
│   ├── middlewares/                   # Logger, autenticación JWT, control de admin, body
│   ├── models/                        # Schemas de Mongoose (products, categories, users, orders)
│   ├── routes/                        # Definición de rutas
│   ├── scripts/                       # make-admin.js y migrate.js
│   ├── tests/                         # Tests de contrato, autenticación y pedidos
│   ├── utils/                         # Validaciones, errores HTTP y cálculo de importes
│   ├── app.js                         # Express + manejo global de errores
│   ├── db.js                          # Conexión a MongoDB
│   ├── seed.js                        # Carga inicial del catálogo
│   └── package.json
│
├── client/                            # SPA Frontend (React + Vite)
│   ├── src/
│   │   ├── assets/                    # Imágenes, fuentes
│   │   ├── components/                # Navbar, ProductList, ProductCard, etc.
│   │   ├── hooks/                     # useProducts, useForm
│   │   ├── pages/                     # Home, Admin, ProductFormPage
│   │   ├── services/                  # Capa de consumo de la API
│   │   ├── utils/                     # Helpers (formatPrice)
│   │   ├── App.jsx                    # Rutas y estado del carrito
│   │   ├── index.css                  # Estilos globales
│   │   └── main.jsx                   # Punto de entrada
│   ├── index.html
│   └── package.json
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
