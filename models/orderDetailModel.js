// models/orderDetailModel.js
const mongoose = require("mongoose");

const orderDetailSchema = new mongoose.Schema({
  orderHeaderId: { type: mongoose.Schema.Types.ObjectId, ref: "OrderHeader", required: true },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  count: { type: Number, required: true },
  price: { type: Number, required: true }
}, { timestamps: true });

module.exports = mongoose.model("OrderDetail", orderDetailSchema);
