// controllers/authOAuthController.js
const bcrypt = require("bcryptjs");
const User = require("../models/userModel");

exports.completeGet = (req, res) => {
  const oauth = req.session.oauth || null;
  if (!oauth) {
    // nothing to complete — send to login
    return res.redirect("/login");
  }

  // Render a small form prefilled from session.oauth
  res.render("auth/complete", { oauth });
};

exports.completePost = async (req, res) => {
  try {
    const oauth = req.session.oauth;
    if (!oauth) {
      return res.redirect("/login");
    }

    // read submitted fields
    const { name, email, streetAddress, city, state, postalCode, phoneNumber } = req.body;

    // If email exists, attach provider id if not already
    let user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      // create new user
      const randomPass = Math.random().toString(36).slice(-8);
      const passwordHash = await bcrypt.hash(randomPass, 10);

      const newUser = {
        name,
        email: email.toLowerCase(),
        passwordHash,
        companyId: null,
        role: "Individual User",
        streetAddress: streetAddress || "",
        city: city || "",
        state: state || "",
        postalCode: postalCode || "",
        phoneNumber: phoneNumber || "",
        emailConfirmed: true // consider marking confirmed since provider validated email
      };

      // attach provider id
      if (oauth.provider === "google") newUser.googleId = oauth.providerId;
      if (oauth.provider === "facebook") newUser.facebookId = oauth.providerId;

      user = new User(newUser);
      await user.save();
    } else {
      // user exists — ensure provider id and emailConfirmed
      if (oauth.provider === "google" && !user.googleId) user.googleId = oauth.providerId;
      if (oauth.provider === "facebook" && !user.facebookId) user.facebookId = oauth.providerId;
      if (!user.emailConfirmed) user.emailConfirmed = true;
      // fill missing fields from submitted form if empty in DB
      user.name = user.name || name;
      user.streetAddress = user.streetAddress || streetAddress || "";
      user.city = user.city || city || "";
      user.state = user.state || state || "";
      user.postalCode = user.postalCode || postalCode || "";
      user.phoneNumber = user.phoneNumber || phoneNumber || "";
      await user.save();
    }

    // login the user
    req.logIn(user, (err) => {
      // clear oauth session
      delete req.session.oauth;
      if (err) {
        console.error("Login after complete error:", err);
        return res.redirect("/login");
      }
      return res.redirect(req.session.returnTo || "/");
    });
  } catch (err) {
    console.error("completePost error:", err);
    req.flash("error_msg", "Something went wrong. Try again.");
    return res.redirect("/login");
  }
};
