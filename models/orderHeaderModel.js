const mongoose = require("mongoose");

const orderHeaderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  orderDate: { type: Date, default: Date.now },
  shippingDate: { type: Date },
  orderTotal: { type: Number, default: 0 },
  trackingNumber: String,
  carrier: String,
  orderStatus: { type: String, default: "Pending" },
  paymentStatus: { type: String, default: "Pending" },
  paymentDate: Date,
  paymentDueDate: Date,
  transactionId: String,
  name: String,
  streetAddress: String,
  city: String,
  state: String,
  postalCode: String,
  phoneNumber: String
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for order details
orderHeaderSchema.virtual('orderDetails', {
  ref: 'OrderDetail',
  localField: '_id',
  foreignField: 'orderHeaderId'
});

module.exports = mongoose.model("OrderHeader", orderHeaderSchema);