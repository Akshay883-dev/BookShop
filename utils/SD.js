// utils/SD.js
function getPriceBasedOnQuantity(qty, price, price50, price100) {
  if (qty < 50) return price;
  else if (qty < 100) return price50;
  return price100;
}

module.exports = {
  getPriceBasedOnQuantity,
  OrderStatus: {
    Pending: "Pending",
    Approved: "Approved",
    Processing: "Processing",
    Shipped: "Shipped",
    Cancelled: "Cancelled",
    Refunded: "Refunded"
  },
  PaymentStatus: {
    Pending: "Pending",
    Approved: "Approved",
    DelayPayment: "DelayPayment",
    Rejected: "Rejected"
  }
};
