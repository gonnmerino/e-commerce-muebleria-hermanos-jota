const mongoose = require('mongoose');

const TIMESTAMPS = { createdAt: 'creadoEn', updatedAt: 'actualizadoEn' };

async function getCollection(db, name) {
  const exists = await db.listCollections({ name }).hasNext();
  return exists ? db.collection(name) : null;
}

async function dropIndex(collection, indexName) {
  const indexes = await collection.indexes();
  if (indexes.some((index) => index.name === indexName)) {
    await collection.dropIndex(indexName);
    console.log(`  índice ${indexName} eliminado de ${collection.collectionName}`);
  }
}

async function renameFields(collection, label, renames) {
  const result = await collection.updateMany({}, { $rename: renames });
  console.log(`  ${label}: ${result.modifiedCount} documento(s) actualizados`);
}

async function migrateCategories(db) {
  const categories = await getCollection(db, 'categories');
  if (!categories) return;
  console.log('categories');
  await dropIndex(categories, 'name_1');
  await renameFields(categories, 'campos', { name: 'nombre', ...TIMESTAMPS });
}

async function migrateProducts(db) {
  const products = await getCollection(db, 'products');
  if (!products) return;
  console.log('products');
  await renameFields(products, 'campos', {
    name: 'nombre',
    price: 'precio',
    image: 'imagenUrl',
    description: 'descripcion',
    categoryId: 'categoriaId',
    featured: 'destacado',
    specs: 'especificaciones',
    ...TIMESTAMPS,
  });
  await renameFields(products, 'especificaciones', {
    'especificaciones.dimensions': 'especificaciones.dimensiones',
    'especificaciones.finish': 'especificaciones.acabado',
    'especificaciones.weight': 'especificaciones.peso',
  });
}

async function migrateUsers(db) {
  const users = await getCollection(db, 'users');
  if (!users) return;
  console.log('users');
  await renameFields(users, 'campos', { password: 'contrasena', role: 'rol', ...TIMESTAMPS });
  const result = await users.updateMany({ rol: 'customer' }, { $set: { rol: 'cliente' } });
  console.log(`  rol customer → cliente: ${result.modifiedCount} documento(s)`);
}

async function migrateOrders(db) {
  const orders = await getCollection(db, 'orders');
  if (!orders) return;
  console.log('orders');
  await dropIndex(orders, 'userId_1');

  const result = await orders.updateMany({ userId: { $exists: true } }, [
    {
      $set: {
        usuarioId: '$userId',
        items: {
          $map: {
            input: '$items',
            as: 'item',
            in: {
              productoId: '$$item.productId',
              nombre: '$$item.nombre',
              precio: '$$item.precio',
              cantidad: '$$item.quantity',
            },
          },
        },
        estado: {
          $switch: {
            branches: [
              { case: { $eq: ['$status', 'pending'] }, then: 'pendiente' },
              { case: { $eq: ['$status', 'paid'] }, then: 'pagado' },
              { case: { $eq: ['$status', 'shipped'] }, then: 'enviado' },
              { case: { $eq: ['$status', 'delivered'] }, then: 'entregado' },
              { case: { $eq: ['$status', 'cancelled'] }, then: 'cancelado' },
            ],
            default: 'pendiente',
          },
        },
        creadoEn: '$createdAt',
        actualizadoEn: '$updatedAt',
      },
    },
    { $unset: ['userId', 'status', 'createdAt', 'updatedAt'] },
  ]);
  console.log(`  campos: ${result.modifiedCount} documento(s) actualizados`);
}

async function migrate() {
  await mongoose.connect(process.env.MONGO_URI);
  const db = mongoose.connection.db;
  console.log(`Migrando la base ${mongoose.connection.name} a los campos en español`);

  await migrateCategories(db);
  await migrateProducts(db);
  await migrateUsers(db);
  await migrateOrders(db);

  console.log('Migración terminada');
  await mongoose.disconnect();
}

migrate().catch((error) => {
  console.error('Falló la migración:', error.message);
  process.exit(1);
});
