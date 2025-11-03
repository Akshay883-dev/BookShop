const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  author: { type: String, required: true },
  isbn: { type: String, required: true },
  listPrice: { type: Number, required: true, min: 1, max: 1000 },
  price: { type: Number, required: true, min: 1, max: 1000 },
  price50: { type: Number, required: true, min: 1, max: 1000 },
  price100: { type: Number, required: true, min: 1, max: 1000 },
  imageUrl: { type: String },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
  coverTypeId: { type: mongoose.Schema.Types.ObjectId, ref: "CoverType", required: true }
}, { timestamps: true });

module.exports = mongoose.model("Product", productSchema);
