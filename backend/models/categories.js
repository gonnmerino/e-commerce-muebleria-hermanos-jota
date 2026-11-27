const { model, Schema } = require("mongoose");

const categorySchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "The name is required"],
      unique: true,
      trim: true,
    },
  },
  { timestamps: true },
);

module.exports = model("Category", categorySchema);
