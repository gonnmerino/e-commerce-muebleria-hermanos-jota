const express = require('express');
const cors = require('cors');
const logger = require('./middlewares/logger.middleware');
const ensureBody = require('./middlewares/body.middleware');
const connectDB = require('./db.js');
const productsRouter = require('./routes/products.routes');
const categoriesRouter = require('./routes/categories.routes');
const authRouter = require('./routes/auth.routes');
const ordersRouter = require('./routes/orders.routes');
const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.JWT_SECRET) {
  console.error('Falta la variable de entorno JWT_SECRET');
  process.exit(1);
}

app.use(cors());
app.use(express.json());
app.use(ensureBody);
app.use(logger);

app.get('/api', (req, res) => {
  res.json({
    nombre: "API Mueblería Hermanos Jota",
    version: "1.0.0",
    descripcion: "Endpoints disponibles de la tienda: catálogo, categorías, usuarios y pedidos.",
    endpoints: {
      "POST /api/productos": "Crear un nuevo producto (requiere JWT de admin)",
      "GET /api/productos": "Obtener el listado completo de productos (admite ?categoriaId=)",
      "GET /api/productos/:id": "Obtener un producto específico por su ID",
      "PUT /api/productos/:id": "Actualizar un producto (requiere JWT de admin)",
      "DELETE /api/productos/:id": "Eliminar un producto específico por su ID (requiere JWT de admin)",
      "GET /api/categorias": "Obtener el listado de categorías",
      "POST /api/categorias": "Crear una categoría (requiere JWT de admin)",
      "PUT /api/categorias/:id": "Renombrar una categoría (requiere JWT de admin)",
      "DELETE /api/categorias/:id": "Eliminar una categoría sin productos (requiere JWT de admin)",
      "POST /api/usuarios/registro": "Registrar un usuario nuevo",
      "POST /api/usuarios/login": "Iniciar sesión y obtener un JWT",
      "GET /api/usuarios/perfil": "Obtener el usuario autenticado (requiere JWT)",
      "POST /api/pedidos": "Crear un pedido a nombre del usuario autenticado (requiere JWT)",
      "GET /api/pedidos": "Listar los pedidos del usuario autenticado (requiere JWT)",
      "GET /api/pedidos/:id": "Obtener un pedido del usuario autenticado (requiere JWT)",
      "GET /api/pedidos/todos": "Listar los pedidos de todos los usuarios, con nombre y email del cliente. Admite ?estado= (requiere JWT de admin)",
      "PUT /api/pedidos/:id/estado": "Cambiar el estado de un pedido (requiere JWT de admin)"
    }
  })
});

app.use('/api/productos', productsRouter);
app.use('/api/categorias', categoriesRouter);
app.use('/api/usuarios', authRouter);
app.use('/api/pedidos', ordersRouter);

app.use((req, res) => {
  res.status(404).json({ error: `La ruta ${req.originalUrl} no existe` });
});

app.use((err, req, res, next) => {
  if (err.name === 'CastError') {
    return res.status(400).json({
      error: err.path === '_id'
        ? 'El id no tiene un formato válido'
        : `El valor del campo ${err.path} no es válido`
    });
  }
  if (err.name === 'ValidationError') {
    const mensajes = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: mensajes.join('. ') });
  }
  if (err.code === 11000) {
    const campo = Object.keys(err.keyValue || {})[0];
    return res.status(409).json({
      error: campo ? `Ya existe un registro con ese valor de ${campo}` : 'El recurso ya existe'
    });
  }
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'Token inválido o expirado' });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la solicitud no es un JSON válido' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'El cuerpo de la solicitud es demasiado grande' });
  }
  const statusCode = err.statusCode || err.status || 500;
  if (statusCode >= 500) console.error(err);
  res.status(statusCode).json({
    error: statusCode >= 500 ? 'Ocurrió un error inesperado en el servidor' : err.message
  });
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
  });
})
