const fs = require("fs");
const path = require("path");
const Product = require("../models/productModel");
const Category = require("../models/categoryModel");
const CoverType = require("../models/coverTypeModel");

exports.index = async (req, res) => {
  const products = await Product.find().populate("categoryId").populate("coverTypeId");
  res.render("products/index", { products });
};

exports.upsertForm = async (req, res) => {
  const categories = await Category.find();
  const coverTypes = await CoverType.find();
  let product = null;
  if (req.params.id) {
    product = await Product.findById(req.params.id);
  }
  res.render("products/upsert", { product, categories, coverTypes });
};

exports.save = async (req, res) => {
  try {
    let productData = req.body;
    let productDoc = null;
    if (req.params.id) {
      productDoc = await Product.findById(req.params.id);
    }

    if (req.file) {
      if (productDoc && productDoc.imageUrl) {
        const oldPath = path.join(__dirname, "../public", productDoc.imageUrl);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      productData.imageUrl = "/images/products/" + req.file.filename;
    } else if (productDoc) {
      productData.imageUrl = productDoc.imageUrl;
    }

    if (req.params.id) {
      await Product.findByIdAndUpdate(req.params.id, productData, { new: true });
    } else {
      await Product.create(productData);
    }
    res.redirect("/products");
  } catch (err) {
    console.error(err);
    res.status(400).send(err.message);
  }
};

// handle delete
exports.delete = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (product && product.imageUrl) {
    const imagePath = path.join(__dirname, "../public", product.imageUrl);
    if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
  }
  await Product.findByIdAndDelete(req.params.id);
  res.redirect("/products");
};
