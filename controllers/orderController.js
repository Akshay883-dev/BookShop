const OrderHeader = require("../models/orderHeaderModel");
const OrderDetail = require("../models/orderDetailModel");

exports.index = (req, res) => {
  res.render("orders/index");
};

// ✅ API to get all orders (filter by date and status)
exports.getAll = async (req, res) => {
  try {
    const { startDate, endDate, status } = req.query;

    let filter = {};
    if (startDate && endDate) {
      filter.orderDate = {
        $gte: new Date(startDate),
        $lte: new Date(new Date(endDate).setHours(23, 59, 59, 999))
      };
    }
    if (status && status !== "All") {
      filter.orderStatus = status;
    }

    const orders = await OrderHeader.find(filter)
      .populate("userId")
      .sort({ orderDate: -1 });

    res.json({ data: orders });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
};

// ✅ Show details page
exports.details = async (req, res) => {
  try {
    const id = req.params.id;

    const orderHeader = await OrderHeader.findById(id).populate("userId");
    const orderDetail = await OrderDetail.find({ orderHeaderId: id })
      .populate("productId");

    if (!orderHeader) return res.status(404).send("Order not found");

    res.render("orders/details", { orderHeader, orderDetail });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
};
