// config/passport.js
const LocalStrategy = require("passport-local").Strategy;
const bcrypt = require("bcryptjs");
const User = require("../models/userModel");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const FacebookStrategy = require("passport-facebook").Strategy;

module.exports = function(passport) {
  // Local strategy (email + password)
  passport.use(
    new LocalStrategy({ usernameField: "email" }, async (email, password, done) => {
      try {
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) return done(null, false, { message: "No user found" });

        // Check lockout (if you implemented it)
        if (user.lockoutEnd && user.lockoutEnd > Date.now()) {
          return done(null, false, { message: "Account locked" });
        }

        const match = await bcrypt.compare(password, user.passwordHash);
        if (match) return done(null, user);
        return done(null, false, { message: "Invalid credentials" });
      } catch (err) {
        console.error("LocalStrategy error:", err);
        return done(err);
      }
    })
  );

  // Google OAuth2
  passport.use(
    new GoogleStrategy({
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
      passReqToCallback: true
    }, async (req, accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails && profile.emails[0] ? profile.emails[0].value : null;
        const name = profile.displayName || `${profile.name?.givenName || ""} ${profile.name?.familyName || ""}`.trim();
        const picture = profile.photos && profile.photos[0] ? profile.photos[0].value : null;

        // Find user by googleId or email
        let user =
          (profile.id && await User.findOne({ googleId: profile.id })) ||
          (email && await User.findOne({ email: email.toLowerCase() }));

        if (user) {
          // Attach googleId if found by email only
          if (!user.googleId && profile.id) {
            user.googleId = profile.id;
            user.emailConfirmed = true;
            await user.save();
          }
          return done(null, user);
        }

        // If provider returned enough info to create a user immediately
        if (email && name) {
          const randomPass = Math.random().toString(36).slice(-8);
          const passwordHash = await bcrypt.hash(randomPass, 10);

          user = new User({
            name,
            email: email.toLowerCase(),
            passwordHash,
            companyId: null,
            role: "Individual User",
            googleId: profile.id,
            emailConfirmed: true,
            streetAddress: "",
            city: "",
            state: "",
            postalCode: "",
            phoneNumber: ""
          });

          // optionally save picture somewhere if your schema supports it
          await user.save();
          return done(null, user);
        }

        // Not enough data — stash minimal oauth info in session and return false so route can redirect to /auth/complete
        req.session.oauth = {
          provider: "google",
          providerId: profile.id,
          email,
          name,
          picture
        };
        return done(null, false);
      } catch (err) {
        console.error("GoogleStrategy error:", err);
        return done(err);
      }
    })
  );

  // Facebook OAuth
  passport.use(
    new FacebookStrategy({
      clientID: process.env.FACEBOOK_CLIENT_ID,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
      callbackURL: process.env.FACEBOOK_CALLBACK_URL,
      profileFields: ['id', 'displayName', 'email', 'name', 'picture.type(large)'],
      passReqToCallback: true
    }, async (req, accessToken, refreshToken, profile, done) => {
      try {
        // Facebook may not always return email (user may not have granted it)
        const email = profile.emails && profile.emails[0] ? profile.emails[0].value : null;
        const name = profile.displayName || `${profile.name?.givenName || ""} ${profile.name?.familyName || ""}`.trim();
        const picture = profile.photos && profile.photos[0] ? profile.photos[0].value : null;

        let user =
          (profile.id && await User.findOne({ facebookId: profile.id })) ||
          (email && await User.findOne({ email: email.toLowerCase() }));

        if (user) {
          if (!user.facebookId && profile.id) {
            user.facebookId = profile.id;
            user.emailConfirmed = true;
            await user.save();
          }
          return done(null, user);
        }

        if (email && name) {
          const randomPass = Math.random().toString(36).slice(-8);
          const passwordHash = await bcrypt.hash(randomPass, 10);

          user = new User({
            name,
            email: email.toLowerCase(),
            passwordHash,
            companyId: null,
            role: "Individual User",
            facebookId: profile.id,
            emailConfirmed: true,
            streetAddress: "",
            city: "",
            state: "",
            postalCode: "",
            phoneNumber: ""
          });

          await user.save();
          return done(null, user);
        }

        // not enough data, stash the oauth info for the /auth/complete form
        req.session.oauth = {
          provider: "facebook",
          providerId: profile.id,
          email,
          name,
          picture
        };
        return done(null, false);
      } catch (err) {
        console.error("FacebookStrategy error:", err);
        return done(err);
      }
    })
  );

  // serialize / deserialize
  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id).populate("companyId");
      done(null, user);
    } catch (err) {
      done(err);
    }
  });
};
