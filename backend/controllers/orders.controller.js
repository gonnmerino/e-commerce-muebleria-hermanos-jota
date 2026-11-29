const mongoose = require("mongoose");
const Order = require("../models/orders");
const Product = require("../models/products");
const { isValidId } = require("../utils/validations");
const { HttpError } = require("../utils/errors");
const { sumAmounts } = require("../utils/money");

const isValidItem = (item) =>
  isValidId(item?.productoId) && Number.isInteger(item.cantidad) && item.cantidad >= 1;

const create = async (req, res) => {
  if (!Array.isArray(req.body.items) || req.body.items.length === 0) {
    return res.status(400).json({ error: "El pedido debe incluir al menos un producto" });
  }
  if (!req.body.items.every(isValidItem)) {
    return res.status(400).json({
      error: "Cada producto debe tener un productoId válido y una cantidad entera mayor a 0",
    });
  }

  const items = req.body.items.map(({ productoId, cantidad }) => ({
    productoId: productoId.toLowerCase(),
    cantidad,
  }));

  const products = await Product.find({ _id: { $in: items.map((i) => i.productoId) } });
  const productById = new Map(products.map((p) => [String(p._id), p]));

  if (items.some((i) => !productById.has(i.productoId))) {
    return res.status(400).json({ error: "Alguno de los productos no existe" });
  }

  const orderItems = items.map(({ productoId, cantidad }) => {
    const product = productById.get(productoId);
    return { productoId, nombre: product.nombre, precio: product.precio, cantidad };
  });

  const savedOrder = await mongoose.connection.transaction(async (session) => {
    for (const item of orderItems) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.productoId, stock: { $gte: item.cantidad } },
        { $inc: { stock: -item.cantidad } },
        { session },
      );
      if (!updated) {
        throw new HttpError(400, `Stock insuficiente para "${item.nombre}"`);
      }
    }

    const [order] = await Order.create(
      [{ usuarioId: req.user._id, items: orderItems, total: sumAmounts(orderItems) }],
      { session },
    );
    return order;
  });

  res.status(201).json(savedOrder);
};

const getMyOrders = async (req, res) => {
  const orders = await Order.find({ usuarioId: req.user._id }).sort({ creadoEn: -1 });
  res.status(200).json(orders);
};

const getById = async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, usuarioId: req.user._id });
  if (!order) {
    return res.status(404).json({ error: "Pedido no encontrado" });
  }
  res.status(200).json(order);
};

const ESTADOS = Order.schema.path("estado").enumValues;

const getAll = async (req, res) => {
  const filter = {};

  if (req.query.estado !== undefined) {
    if (!ESTADOS.includes(req.query.estado)) {
      return res.status(400).json({ error: "El estado del pedido no es válido" });
    }
    filter.estado = req.query.estado;
  }

  const orders = await Order.find(filter)
    .sort({ creadoEn: -1 })
    .populate("usuarioId", "nombre email");
  res.status(200).json(orders);
};

const updateStatus = async (req, res) => {
  if (!ESTADOS.includes(req.body.estado)) {
    return res.status(400).json({ error: "El estado del pedido no es válido" });
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { estado: req.body.estado },
    { returnDocument: "after", runValidators: true },
  ).populate("usuarioId", "nombre email");

  if (!order) {
    return res.status(404).json({ error: "Pedido no encontrado" });
  }
  res.status(200).json(order);
};

module.exports = {
  create,
  getMyOrders,
  getById,
  getAll,
  updateStatus,
};
