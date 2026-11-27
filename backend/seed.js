const mongoose = require('mongoose');
const Product = require('./models/products');
const Category = require('./models/categories');
const products = require('./data/products.json');

async function seed() {
await mongoose.connect(process.env.MONGO_URI);

await Product.deleteMany({});
await Category.deleteMany({});

const names = [...new Set(products.map((p) => p.category).filter(Boolean))];
const categories = await Category.insertMany(names.map((name) => ({ name })));
const categoryIdByName = Object.fromEntries(categories.map((c) => [c.name, c._id]));

const newProducts = await Product.insertMany(
  products.map(({ category, ...product }) => ({
    ...product,
    ...(category && { categoryId: categoryIdByName[category] }),
  }))
);

console.log(`${categories.length} categorias y ${newProducts.length} productos cargados en ${mongoose.connection.name}`);

await mongoose.disconnect();
}

seed().catch((error) => {
console.error('Fallo el seed:', error.message);
process.exit(1);
});
