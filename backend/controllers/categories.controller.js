const Category = require("../models/categories");
const Product = require("../models/products");

const create = async (req, res) => {
  const newCategory = new Category(req.body);
  const savedCategory = await newCategory.save();

  res.status(201).json(savedCategory);
};

const getAll = async (req, res) => {
  const categories = await Category.find().sort({ nombre: 1 });
  res.status(200).json(categories);
};

const update = async (req, res) => {
  if (typeof req.body.nombre !== "string" || !req.body.nombre.trim()) {
    return res.status(400).json({ error: "El nombre es obligatorio" });
  }

  const category = await Category.findByIdAndUpdate(
    req.params.id,
    { nombre: req.body.nombre },
    { returnDocument: "after", runValidators: true },
  );
  if (!category) {
    return res.status(404).json({ error: "Categoría no encontrada" });
  }
  res.status(200).json(category);
};

const remove = async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    return res.status(404).json({ error: "Categoría no encontrada" });
  }

  if ((await Product.exists({ categoriaId: category._id })) !== null) {
    return res.status(409).json({
      error: "No se puede eliminar una categoría que tiene productos",
    });
  }

  await category.deleteOne();
  res.status(200).json({
    mensaje: "Categoría eliminada correctamente",
    categoria: category,
  });
};

module.exports = {
  create,
  getAll,
  update,
  remove,
};
