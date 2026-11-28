const { model, Schema } = require("mongoose");

const productSchema = new Schema(
  {
    nombre: {
      type: String,
      required: [true, "El nombre es obligatorio"],
      trim: true,
    },
    precio: {
      type: Number,
      required: [true, "El precio es obligatorio"],
      min: [0, "El precio no puede ser negativo"],
    },
    categoriaId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
    },
    destacado: {
      type: Boolean,
      default: false,
    },
    imagenUrl: {
      type: String,
      trim: true,
    },
    descripcion: {
      type: String,
      trim: true,
    },
    especificaciones: {
      material: {
        type: String,
      },
      dimensiones: {
        type: String,
      },
      acabado: {
        type: String,
      },
      peso: {
        type: String,
      },
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, "El stock no puede ser negativo"],
    },
  },
  { timestamps: { createdAt: "creadoEn", updatedAt: "actualizadoEn" }, collection: "productos" },
);

module.exports = model("Product", productSchema);
