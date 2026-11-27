const Product = require("../models/products");
const Category = require("../models/categories");

const isValidId = (value) => typeof value === "string" && /^[0-9a-fA-F]{24}$/.test(value);

const categoryExists = async (categoryId) => {
  if (!isValidId(categoryId)) return false;
  return (await Category.exists({ _id: categoryId })) !== null;
};

const create = async (req, res) => {
  if (req.body.categoryId !== undefined && req.body.categoryId !== null) {
    if (!(await categoryExists(req.body.categoryId))) {
      return res.status(400).json({ error: "The category does not exist" });
    }
  }

  const newProduct = new Product(req.body);
  const savedProduct = await newProduct.save();

  res.status(201).json(savedProduct);
};

const getAll = async (req, res) => {
  const filter = {};

  if (req.query.categoryId !== undefined) {
    if (!isValidId(req.query.categoryId)) {
      return res.status(400).json({ error: "Invalid category id" });
    }
    filter.categoryId = req.query.categoryId;
  }

  const products = await Product.find(filter).populate("categoryId", "name");
  res.status(200).json(products);
};

const getById = async (req, res) => {
  const product = await Product.findById(req.params.id).populate("categoryId", "name");
  if (!product) {
    return res.status(404).json({ message: "Producto no encontrado" });
  }
  res.status(200).json(product);
};

const update = async (req, res) => {
  if (req.body.categoryId !== undefined && req.body.categoryId !== null) {
    if (!(await categoryExists(req.body.categoryId))) {
      return res.status(400).json({ error: "The category does not exist" });
    }
  }

  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!product) {
    return res.status(404).json({ message: "Producto no encontrado para actualizar" });
  }
  res.status(200).json(product);
};

// No se permite "delete" como nombre de declaración de variable. Lo dejo acentado por las dudas.
const deleteProduct = async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id)
  if (!product) {
    return res.status(404).json({ message: "Producto no encontrado para eliminar" });
  }
  res.status(200).json({
    message: "Producto eliminado correctamente",
    product
  });
}

module.exports = {
  create,
  getAll,
  getById,
  update,
  deleteProduct
};
