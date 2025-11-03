CoverType = require("../models/coverTypeModel");

// List all cover types
exports.index = async (req, res) => {
  const coverTypes = await CoverType.find();
  res.render("coverTypes/index", { coverTypes });
};

// Show create form
exports.createForm = (req, res) => {
  res.render("coverTypes/create");
};

// Handle create
exports.create = async (req, res) => {
  try {
    await CoverType.create(req.body);
    res.redirect("/coverTypes");
  } catch (err) {
    res.status(400).send(err.message);
  }
};

// Show edit form
exports.editForm = async (req, res) => {
  const coverType = await CoverType.findById(req.params.id);
  res.render("coverTypes/edit", { coverType });
};

// Handle update
exports.update = async (req, res) => {
  await CoverType.findByIdAndUpdate(req.params.id, req.body);
  res.redirect("/coverTypes");
};

// Handle delete
exports.delete = async (req, res) => {
  await CoverType.findByIdAndDelete(req.params.id);
  res.redirect("/coverTypes");
};
