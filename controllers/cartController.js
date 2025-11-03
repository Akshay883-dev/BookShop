const ShoppingCart = require("../models/shoppingCartModel");
const OrderHeader = require("../models/orderHeaderModel");
const OrderDetail = require("../models/orderDetailModel");
const SD = require("../utils/SD");
const stripe = require("../utils/stripe");
const sendEmail = require("../utils/emailSender");


// GET /cart (Index)
exports.index = async (req, res) => {
  if (!req.user) {
    return res.render("cart/index", { listCart: [], orderHeader: {} });
  }

  const listCart = await ShoppingCart.find({ userId: req.user._id })
    .populate("productId");

  let orderTotal = 0;
  listCart.forEach(item => {
    item.price = SD.getPriceBasedOnQuantity(
      item.count,
      item.productId.price,
      item.productId.price50,
      item.productId.price100
    );
    orderTotal += item.price * item.count;
  });

  res.render("cart/index", {
    listCart,
    orderHeader: { orderTotal }
  });
};

// plus
exports.plus = async (req, res) => {
  const cart = await ShoppingCart.findById(req.params.id);
  if (cart) {
    cart.count += 1;
    await cart.save();
  }
  return res.redirect("/cart");
};

// minus
exports.minus = async (req, res) => {
  const cart = await ShoppingCart.findById(req.params.id);
  if (cart && cart.count > 1) {
    cart.count -= 1;
    await cart.save();
  }
  return res.redirect("/cart");
};

// delete
exports.delete = async (req, res) => {
  await ShoppingCart.findByIdAndDelete(req.params.id);
  const count = await ShoppingCart.countDocuments({ userId: req.user._id });
  req.session.cartCount = count;
  return res.redirect("/cart");
};

// GET summary
exports.summaryGet = async (req, res) => {
  
  const selectedIds = req.query.selectedIds ? req.query.selectedIds.split(',') : [];

  const listCart = await ShoppingCart.find({
    userId: req.user._id,
    _id: { $in: selectedIds }
  }).populate("productId");

  let orderTotal = 0;
  listCart.forEach(item => {
    item.price = SD.getPriceBasedOnQuantity(
      item.count,
      item.productId.price,
      item.productId.price50,
      item.productId.price100
    );
    orderTotal += item.price * item.count;
  });

  res.render("cart/summary", {
    listCart,
    orderHeader: {
      name: req.user.name,
      streetAddress: req.user.streetAddress,
      city: req.user.city,
      state: req.user.state,
      postalCode: req.user.postalCode,
      phoneNumber: req.user.phoneNumber,
      orderTotal
    },
    selectedIds: selectedIds.join(",")
  });
};

// POST summary (place order)
exports.summaryPost = async (req, res) => {
  const { stripeToken, selectedIds } = req.body;

  const listCart = await ShoppingCart.find({
    userId: req.user._id,
     _id: { $in: selectedIds.split(",") }
  }).populate("productId");

  const orderHeader = new OrderHeader({
    userId: req.user._id,
    name: req.body.name,
    streetAddress: req.body.streetAddress,
    city: req.body.city,
    state: req.body.state,
    postalCode: req.body.postalCode,
    phoneNumber: req.body.phoneNumber,
    orderStatus: SD.OrderStatus.Pending,
    paymentStatus: SD.PaymentStatus.Pending,
    orderDate: new Date(),
  });

  await orderHeader.save();

  let orderTotal = 0;

  for (const item of listCart) {
    const price = SD.getPriceBasedOnQuantity(
      item.count,
      item.productId.price,
      item.productId.price50,
      item.productId.price100
    );

    const orderDetail = new OrderDetail({
      orderHeaderId: orderHeader._id,
      productId: item.productId._id,
      count: item.count,
      price: price
    });

    orderTotal += price * item.count;
    await orderDetail.save();
  }

  orderHeader.orderTotal = orderTotal;
  // --- Stripe Payment ---
if (!stripeToken) {
  // Delay payment (no card)
  orderHeader.paymentDueDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  orderHeader.paymentStatus = SD.PaymentStatus.DelayPayment;
  orderHeader.orderStatus = SD.OrderStatus.Approved;
} else {
  try {
    const charge = await stripe.charges.create({
      amount: Math.round(orderTotal * 100),
      currency: "usd",
      description: "Order Id: " + orderHeader._id.toString(),
      source: stripeToken
    });

    console.log("STRIPE CHARGE RESULT:", charge);

    if (!charge.balance_transaction) {
      orderHeader.paymentStatus = SD.PaymentStatus.Rejected;
    } else {
      orderHeader.transactionId = charge.balance_transaction;
      if (charge.status && charge.status.toLowerCase() === "succeeded") {
        orderHeader.orderStatus = SD.OrderStatus.Approved;
        orderHeader.paymentStatus = SD.PaymentStatus.Approved;
        orderHeader.paymentDate = new Date(); // ✅ save payment date

        // ✅ Send Payment Confirmation Email
          const subject = `Payment Received — Order #${orderHeader._id}`;
          const message = `
            <p>Hi ${orderHeader.name},</p>
            <p>Thank you for your order placed on <b>${orderHeader.orderDate.toLocaleDateString()}</b>.</p>
            <p><b>Order Details</b><br/>
            Order ID: ${orderHeader._id}<br/>
            Total Amount: ₹${orderHeader.orderTotal.toFixed(2)}<br/>
            Transaction ID: ${orderHeader.transactionId}</p>
            <p>Your payment has been successfully received and your order is confirmed.</p>
            <p>Regards,<br/>Book Shopping Team</p>
          `;

          await sendEmail(req.user.email, subject, message);
          console.log("📧 Payment confirmation email sent to:", req.user.email);
      }
    }
  } catch (err) {
    console.error("Stripe error:", err);
    orderHeader.paymentStatus = SD.PaymentStatus.Rejected;
  }
}

// ✅ Always save after setting status
await orderHeader.save();
console.log("✅ Order Saved:", orderHeader);


  // Clear selected items from cart
  await ShoppingCart.deleteMany({ userId: req.user._id, _id: { $in: selectedIds.split(",") } });
  req.session.cartCount = await ShoppingCart.countDocuments({ userId: req.user._id });

  res.redirect(`/cart/orderConfirmation/${orderHeader._id}`);
};

// OrderConfirmation
exports.orderConfirmation = (req, res) => {
  res.render("cart/orderConfirmation", { orderId: req.params.id });
};

exports.previousOrders = async (req, res) => {
  try {
    if (!req.user) return res.redirect("/login");

    const orders = await OrderHeader.find({
      userId: req.user._id,
      paymentStatus: "Approved"
    })
      .populate({
        path: 'orderDetails',
        populate: { path: 'productId', model: 'Product' }
      })
      .sort({ orderDate: -1 })
      .lean(); 

    res.render("cart/previousOrders", { orders }); 
  } catch (err) {
    console.error("Error in previousOrders:", err);
    res.status(500).send("Server error");
  }
};


exports.addPreviousItemsToCart = async (req, res) => {
  try {
    if (!req.user) {
      return res.redirect("/login");
    }

    const { selectedIds } = req.body;

    if (!selectedIds) {
      req.flash("error_msg", "Please select at least one item to add to cart.");
      return res.redirect("/cart/previousOrders");
    }

    const ids = selectedIds.split(',');

    for (const orderDetailId of ids) {
      const orderDetail = await OrderDetail.findById(orderDetailId)
        .populate('productId');

      if (orderDetail && orderDetail.productId) {
        // Add to ShoppingCart or increment quantity if already exists
        let cartItem = await ShoppingCart.findOne({
          userId: req.user._id,
          productId: orderDetail.productId._id
        });

        if (!cartItem) {
          cartItem = new ShoppingCart({
            userId: req.user._id,
            productId: orderDetail.productId._id,
            count: orderDetail.count
          });
          await cartItem.save();
        } else {
          cartItem.count += orderDetail.count;
          await cartItem.save();
        }
      }
      else {  
        req.flash("error_msg", `This Product  is no longer available.`);
        
      }
    }

    // Update cart count in session
    const cartCount = await ShoppingCart.countDocuments({ userId: req.user._id });
    req.session.cartCount = cartCount;

    req.flash("success_msg", "Selected items added to cart successfully!");
    res.redirect("/cart");
  } catch (err) {
    console.error("Error in addPreviousItemsToCart:", err);
    req.flash("error_msg", "Error adding items to cart.");
    res.redirect("/cart/previousOrders");
  }
};