const mongoose = require('mongoose');

const TIMESTAMPS = { createdAt: 'creadoEn', updatedAt: 'actualizadoEn' };

const COLLECTION_NAMES = {
  products: 'productos',
  categories: 'categorias',
  users: 'usuarios',
  orders: 'pedidos',
};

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

async function renameCollections(db) {
  console.log('colecciones');

  for (const [oldName, newName] of Object.entries(COLLECTION_NAMES)) {
    const source = await getCollection(db, oldName);
    const target = await getCollection(db, newName);
    if (source && target && (await target.countDocuments()) > 0) {
      throw new Error(
        `La colección ${newName} ya tiene datos, no se puede renombrar ${oldName}. Revisala a mano en Atlas.`
      );
    }
  }

  for (const [oldName, newName] of Object.entries(COLLECTION_NAMES)) {
    const source = await getCollection(db, oldName);
    if (!source) continue;
    const target = await getCollection(db, newName);
    if (target) {
      await target.drop();
      console.log(`  colección vacía ${newName} eliminada`);
    }
    await source.rename(newName);
    console.log(`  ${oldName} → ${newName}`);
  }
}

async function migrateCategories(db) {
  const categories = await getCollection(db, COLLECTION_NAMES.categories);
  if (!categories) return;
  console.log('categorias');
  await dropIndex(categories, 'name_1');
  await renameFields(categories, 'campos', { name: 'nombre', ...TIMESTAMPS });
}

async function migrateProducts(db) {
  const products = await getCollection(db, COLLECTION_NAMES.products);
  if (!products) return;
  console.log('productos');
  await dropIndex(products, 'category_1');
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
  const users = await getCollection(db, COLLECTION_NAMES.users);
  if (!users) return;
  console.log('usuarios');
  await renameFields(users, 'campos', { password: 'contrasena', role: 'rol', ...TIMESTAMPS });
  const result = await users.updateMany({ rol: 'customer' }, { $set: { rol: 'cliente' } });
  console.log(`  rol customer → cliente: ${result.modifiedCount} documento(s)`);
}

async function migrateOrders(db) {
  const orders = await getCollection(db, COLLECTION_NAMES.orders);
  if (!orders) return;
  console.log('pedidos');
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
  console.log(`Migrando la base ${mongoose.connection.name} a colecciones y campos en español`);

  await renameCollections(db);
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
