const { model, Schema } = require("mongoose");

const userSchema = new Schema(
  {
    nombre: {
      type: String,
      required: [true, "El nombre es obligatorio"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "El email es obligatorio"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "El email no es válido"],
    },
    contrasena: {
      type: String,
      required: [true, "La contraseña es obligatoria"],
      select: false,
    },
    rol: {
      type: String,
      enum: {
        values: ["cliente", "admin"],
        message: "El rol debe ser cliente o admin",
      },
      default: "cliente",
    },
  },
  {
    timestamps: { createdAt: "creadoEn", updatedAt: "actualizadoEn" },
    collection: "usuarios",
    toJSON: {
      transform: (doc, ret) => {
        delete ret.contrasena;
        return ret;
      },
    },
  },
);

module.exports = model("User", userSchema);
