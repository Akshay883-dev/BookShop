// models/shoppingCartModel.js
const mongoose = require('mongoose');

const shoppingCartSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // ApplicationUserId
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true }, // ProductId
  count: { type: Number, default: 1, min: 1 }, // Count (default 1)
}, { timestamps: true });

module.exports = mongoose.model('ShoppingCart', shoppingCartSchema);
