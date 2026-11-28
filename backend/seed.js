const mongoose = require('mongoose');
const Product = require('./models/products');
const Category = require('./models/categories');
const products = require('./data/products.json');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  await Product.deleteMany({});
  await Category.deleteMany({});

  const names = [...new Set(products.map((p) => p.categoria).filter(Boolean))];
  const categories = await Category.insertMany(names.map((nombre) => ({ nombre })));
  const categoryIdByName = Object.fromEntries(categories.map((c) => [c.nombre, c._id]));

  const newProducts = await Product.insertMany(
    products.map(({ categoria, ...product }) => ({
      ...product,
      ...(categoria && { categoriaId: categoryIdByName[categoria] }),
    }))
  );

  console.log(`${categories.length} categorias y ${newProducts.length} productos cargados en ${mongoose.connection.name}`);

  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error('Fallo el seed:', error.message);
  process.exit(1);
});
