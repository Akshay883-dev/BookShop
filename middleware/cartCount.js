// middleware/cartCount.js
const ShoppingCart = require("../models/shoppingCartModel");

module.exports = async (req, res, next) => {
  if (req.user) {
    const count = await ShoppingCart.countDocuments({ userId: req.user._id });
    req.session.cartCount = count;
    res.locals.cartCount = count; // make available to EJS layout
  } else {
    res.locals.cartCount = 0;
  }
  next();
};
