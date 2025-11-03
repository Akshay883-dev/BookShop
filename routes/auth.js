// routes/auth.js
const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const passport = require("passport");
const authOAuthController = require("../controllers/authOAuthController");

router.get("/register", authController.registerForm);
router.post("/register", authController.register);

router.get("/login", authController.loginForm);
router.post("/login", authController.login);

router.get("/logout", authController.logout);

// START OAuth flows
router.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));
router.get("/facebook", passport.authenticate("facebook", { scope: ["email", "public_profile"] }));

// CALLBACKS -- use a custom callback so we can detect when strategy returned false
router.get("/google/callback", (req, res, next) => {
  passport.authenticate("google", { failureRedirect: "/login" }, (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      // profile incomplete: strategy saved minimal info to req.session.oauth
      return res.redirect("/auth/complete");
    }
    req.logIn(user, (err) => {
      if (err) return next(err);
      return res.redirect(req.session.returnTo || "/");
    });
  })(req, res, next);
});

router.get("/facebook/callback", (req, res, next) => {
  passport.authenticate("facebook", { failureRedirect: "/login" }, (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      return res.redirect("/auth/complete");
    }
    req.logIn(user, (err) => {
      if (err) return next(err);
      return res.redirect(req.session.returnTo || "/");
    });
  })(req, res, next);
});

// Complete profile page and POST
router.get("/complete", authOAuthController.completeGet);
router.post("/complete", authOAuthController.completePost);


module.exports = router;
