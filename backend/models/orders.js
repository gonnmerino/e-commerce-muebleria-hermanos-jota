const { model, Schema } = require("mongoose");

const itemSchema = new Schema(
  {
    productoId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: [true, "El productoId es obligatorio"],
    },
    nombre: {
      type: String,
      required: [true, "El nombre del producto es obligatorio"],
    },
    precio: {
      type: Number,
      required: [true, "El precio del producto es obligatorio"],
      min: [0, "El precio no puede ser negativo"],
    },
    cantidad: {
      type: Number,
      required: [true, "La cantidad es obligatoria"],
      min: [1, "La cantidad debe ser al menos 1"],
    },
  },
  { _id: false },
);

const orderSchema = new Schema(
  {
    usuarioId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "El usuarioId es obligatorio"],
      index: true,
    },
    items: {
      type: [itemSchema],
      validate: [(items) => items.length > 0, "El pedido debe incluir al menos un producto"],
    },
    total: {
      type: Number,
      required: [true, "El total es obligatorio"],
      min: [0, "El total no puede ser negativo"],
    },
    estado: {
      type: String,
      enum: {
        values: ["pendiente", "pagado", "enviado", "entregado", "cancelado"],
        message: "El estado del pedido no es válido",
      },
      default: "pendiente",
    },
  },
  { timestamps: { createdAt: "creadoEn", updatedAt: "actualizadoEn" }, collection: "pedidos" },
);

module.exports = model("Order", orderSchema);
