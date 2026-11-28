const { model, Schema } = require("mongoose");

const categorySchema = new Schema(
  {
    nombre: {
      type: String,
      required: [true, "El nombre es obligatorio"],
      unique: true,
      trim: true,
    },
  },
  { timestamps: { createdAt: "creadoEn", updatedAt: "actualizadoEn" }, collection: "categorias" },
);

module.exports = model("Category", categorySchema);
