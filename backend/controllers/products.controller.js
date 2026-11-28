const Product = require("../models/products");
const Category = require("../models/categories");
const { isValidId } = require("../utils/validations");

const categoryExists = async (categoriaId) => {
  if (!isValidId(categoriaId)) return false;
  return (await Category.exists({ _id: categoriaId })) !== null;
};

const create = async (req, res) => {
  if (req.body.categoriaId !== undefined && req.body.categoriaId !== null) {
    if (!(await categoryExists(req.body.categoriaId))) {
      return res.status(400).json({ error: "La categoría no existe" });
    }
  }

  const newProduct = new Product(req.body);
  const savedProduct = await newProduct.save();

  res.status(201).json(savedProduct);
};

const getAll = async (req, res) => {
  const filter = {};

  if (req.query.categoriaId !== undefined) {
    if (!isValidId(req.query.categoriaId)) {
      return res.status(400).json({ error: "El id de la categoría no es válido" });
    }
    filter.categoriaId = req.query.categoriaId;
  }

  const products = await Product.find(filter).populate("categoriaId", "nombre");
  res.status(200).json(products);
};

const getById = async (req, res) => {
  const product = await Product.findById(req.params.id).populate("categoriaId", "nombre");
  if (!product) {
    return res.status(404).json({ error: "Producto no encontrado" });
  }
  res.status(200).json(product);
};

const update = async (req, res) => {
  if (req.body.categoriaId !== undefined && req.body.categoriaId !== null) {
    if (!(await categoryExists(req.body.categoriaId))) {
      return res.status(400).json({ error: "La categoría no existe" });
    }
  }

  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!product) {
    return res.status(404).json({ error: "Producto no encontrado" });
  }
  res.status(200).json(product);
};

const deleteProduct = async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    return res.status(404).json({ error: "Producto no encontrado" });
  }
  res.status(200).json({
    mensaje: "Producto eliminado correctamente",
    producto: product,
  });
};

module.exports = {
  create,
  getAll,
  getById,
  update,
  deleteProduct,
};
