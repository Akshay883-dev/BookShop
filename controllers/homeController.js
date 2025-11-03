const Product = require('../models/productModel');
const OrderDetail = require("../models/orderDetailModel");
const OrderHeader = require("../models/orderHeaderModel");


exports.index = async (req, res) => {
  try {
    
    const orderDetails = await OrderDetail.find()
      .populate({
        path: 'orderHeaderId',
        match: { paymentStatus: 'Approved' }
      })
      .populate('productId');

    
    const soldCounts = {};
    orderDetails.forEach(od => {
      if (od.orderHeaderId && od.orderHeaderId.paymentStatus === "Approved" && od.productId) {
        const productId = od.productId._id.toString();
        soldCounts[productId] = (soldCounts[productId] || 0) + od.count;
      }
    });

    // Get all products
    let products = await Product.find()
      .populate("categoryId")
      .populate("coverTypeId");

    // Sort by sales count (descending)
    products = products.sort((a, b) => {
      const aSold = soldCounts[a._id.toString()] || 0;
      const bSold = soldCounts[b._id.toString()] || 0;
      return bSold - aSold;
    });

    res.render("home/index", {
      title: "Home",
      products,
      soldCounts
    });
  } catch (err) {
    console.error("Error in home index:", err);
    res.status(500).send("Server error");
  }
};

exports.searchSuggestions = async (req, res) => {
  let { search, filter } = req.query;
  let products = [];

  try {
    if (search && filter) {
      search = search.toLowerCase();

      let query = {};
      if (filter === 'Title') {
        query = { title: new RegExp(search, 'i') };
      }
      if (filter === 'Author') {
        query = { author: new RegExp(search, 'i') };
      }

      products = await Product.find(query)
        .populate('categoryId')
        .populate('coverTypeId');

      // For Category or CoverType filter, do it after populate
      if (filter === 'Category') {
        products = products.filter(p =>
          p.categoryId?.name?.toLowerCase().includes(search)
        );
      }
      if (filter === 'CoverType') {
        products = products.filter(p =>
          p.coverTypeId?.name?.toLowerCase().includes(search)
        );
      }
    } else {
      // If no search, return empty array
      products = [];
    }

    // Get sold counts for the filtered products
    const orderDetails = await OrderDetail.find()
      .populate({
        path: 'orderHeaderId',
        match: { paymentStatus: 'Approved' }
      })
      .populate('productId');

    const soldCounts = {};

    orderDetails.forEach(od => {
      if (od.orderHeaderId && od.orderHeaderId.paymentStatus === "Approved"&& od.productId) {
        const productId = od.productId._id.toString();
        soldCounts[productId] = (soldCounts[productId] || 0) + od.count;
      }
    });

    // Sort search results by sales count
    products = products.sort((a, b) => {
      const aSold = soldCounts[a._id.toString()] || 0;
      const bSold = soldCounts[b._id.toString()] || 0;
      return bSold - aSold;
    });

    res.render('home/_searchResults', { 
      products, 
      soldCounts, 
      layout: false 
    });

  } catch (err) {
    console.error("Error in search suggestions:", err);
    res.render('home/_searchResults', { 
      products: [], 
      soldCounts: {}, 
      layout: false 
    });
  }
};
// GET /details/:id
exports.detailsGet = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("categoryId")
      .populate("coverTypeId");

    if (!product) return res.status(404).send("Product not found");

    res.render("home/details", { product, count: 1 });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
};

// POST /details/:id (Add to cart)
const ShoppingCart = require("../models/shoppingCartModel");

exports.detailsPost = async (req, res) => {
  try {
    if (!req.isAuthenticated()) {
      req.session.returnTo = req.originalUrl;
      return res.redirect("/login");
    }

    const userId = req.user._id;
    const productId = req.params.id;
    let count = parseInt(req.body.count, 10) || 1;
    if (count < 1) count = 1;

    let cartItem = await ShoppingCart.findOne({ userId, productId });
    if (cartItem) {
      cartItem.count += count;
      await cartItem.save();
    } else {
      await ShoppingCart.create({ userId, productId, count });
    }

    // Update cart count
    const cartCount = await ShoppingCart.countDocuments({ userId });
    req.session.cartCount = cartCount;

    return res.redirect("/");
  } catch (err) {
    console.error(err);
    res.status(400).send(err.message);
  }
};