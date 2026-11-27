const { model, Schema } = require("mongoose");

const productSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "The name is required"],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "The price is required"],
      min: [0, "The price cannot be negative"],
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
    },
    featured: {
      type: Boolean,
      default: false,
    },
    image: {
      type: String,
    },
    description: {
      type: String,
      trim: true,
    },
    specs: {
      material: {
        type: String,
      },
      dimensions: {
        type: String,
      },
      finish: {
        type: String,
      },
      weight: {
        type: String,
      },
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, "Stock cannot be negative"],
    },
  },
  { timestamps: true },
);

module.exports = model("Product", productSchema);