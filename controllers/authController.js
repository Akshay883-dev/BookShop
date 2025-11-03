
const bcrypt = require("bcryptjs");
const User = require("../models/userModel");
const Company = require("../models/companyModel");
const roles = require("../utils/roles");
const passport = require("passport");


exports.registerForm = async (req, res) => {
  const companies = await Company.find(); 
  const filteredRoles = { ...roles };
  delete filteredRoles.ROLE_ADMIN;
  res.render("auth/register", { companies, roles: filteredRoles });
};


// POST Register
exports.register = async (req, res) => {
  try {
    const { name, streetAddress, city, state, postalCode,
            phoneNumber, email, password, companyId, role } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      req.flash("error_msg", "Email already exists. Please register with another email.");
      return res.redirect("/register");
    }
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name, streetAddress, city, state, postalCode,
      phoneNumber, email, passwordHash: hashedPassword,
      companyId: companyId || null,
      role: role || roles.ROLE_INDIVIDUAL
    });

    await user.save();
    
    if (req.user && req.user.role === "Admin") {
    req.flash("success_msg", "User " + user.name + " has been created successfully!");
    return res.redirect("/admin/users");
    } 
    else {
    req.login(user, (err) => {
    if (err) throw err;
    req.flash("success_msg", "Welcome, " + user.name + "! Your account has been created.");
    return res.redirect("/");
  });
  }
  } catch (err) {
    console.error(err);
    req.flash("error_msg", "Something went wrong. Try again.");
    res.redirect("/register");
  }
};



exports.loginForm = (req, res) => {
  res.render("auth/login");
};

exports.login = passport.authenticate("local", {
  successRedirect: "/",
  failureRedirect: "/login",
  failureFlash: true,
  
});

exports.logout = (req, res) => {
  req.logout(() => {
    req.flash("success_msg", "You have been logged out successfully.");
    res.redirect("/login");
  });
};
