const Category = require("../models/categories");

const create = async (req, res) => {
  const newCategory = new Category(req.body);
  const savedCategory = await newCategory.save();

  res.status(201).json(savedCategory);
};

const getAll = async (req, res) => {
  const categories = await Category.find().sort({ nombre: 1 });
  res.status(200).json(categories);
};

module.exports = {
  create,
  getAll,
};
