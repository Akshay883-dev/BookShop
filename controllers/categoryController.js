const Category = require("../models/categoryModel");

// List all categories
exports.index = async (req, res) => {
  const categories = await Category.find();
  res.render("categories/index", { categories });
};

// Show create form
exports.createForm = (req, res) => {
  res.render("categories/create");
};

// Handle create
exports.create = async (req, res) => {
  try {
    await Category.create(req.body);
    res.redirect("/categories");
  } catch (err) {
    res.status(400).send(err.message);
  }
};

// Show edit form
exports.editForm = async (req, res) => {
  const category = await Category.findById(req.params.id);
  res.render("categories/edit", { category });
};

// Handle update
exports.update = async (req, res) => {
  await Category.findByIdAndUpdate(req.params.id, req.body);
  res.redirect("/categories");
};

// Handle delete
exports.delete = async (req, res) => {
  await Category.findByIdAndDelete(req.params.id);
  res.redirect("/categories");
};
