
const User = require("../models/userModel");
const Company = require("../models/companyModel");
const roles = require("../utils/roles");

exports.index = (req, res) => {
  res.render("admin/users/index");
};

exports.getAll = async (req, res) => {
  const users = await User.find().populate("companyId");

  const filtered = users.filter(u => u.role !== roles.ROLE_ADMIN);

  res.json({ data: filtered });
};

exports.lockUnlock = async (req, res) => {
  const { id } = req.body;
  const user = await User.findById(id);
  if (!user) return res.json({ success: false, message: "User not found" });

  if (user.lockoutEnd && user.lockoutEnd > Date.now()) {
    user.lockoutEnd = Date.now(); 
  } else {
    user.lockoutEnd = new Date(Date.now() + 100 * 365 * 24 * 60 * 60 * 1000); 
  }
  await user.save();

  res.json({
    success: true,
    message: user.lockoutEnd > Date.now() ? "User successfully locked" : "User successfully unlocked"
  });
};
