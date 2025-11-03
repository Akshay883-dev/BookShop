const Company = require("../models/companyModel");

// Render index page
exports.index = async (req, res) => {
  const companies = await Company.find();
  res.render("companies/index", { companies });
};

// Delete
exports.delete = async (req, res) => {
  await Company.findByIdAndDelete(req.params.id);
  res.redirect("/companies");
};

// Show upsert form
exports.upsertForm = async (req, res) => {
  let company = {};
  if (req.params.id) {
    company = await Company.findById(req.params.id);
    if (!company) return res.status(404).send("Not Found");
  }
  res.render("companies/upsert", { company });
};

// Handle create/update
exports.upsert = async (req, res) => {
  try {
    if (req.body.isAuthorizedCompany === 'true') {
        req.body.isAuthorizedCompany = true;
    } else {
        req.body.isAuthorizedCompany = false;
    }
    if (req.params.id) {
      await Company.findByIdAndUpdate(req.params.id, req.body);
    } else {
      await Company.create(req.body);
    }
    res.redirect("/companies");
  } catch (err) {
    console.error(err);
    res.status(400).send(err.message);
  }
};
