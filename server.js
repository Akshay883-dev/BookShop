
const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");
const open = require("open").default;
const expressLayouts = require("express-ejs-layouts");
dotenv.config();
const session = require("express-session");
const passport = require("passport");
const MongoStore = require("connect-mongo");

const cartCount = require("./middleware/cartCount");
const flash = require("connect-flash");
require("./config/passport")(passport);


const app = express();



// sessions
app.use(
  session({
    secret: "supersecret",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.DB_URL })
  })
);

// passport middleware
app.use(passport.initialize());
app.use(passport.session());
app.use(cartCount);

app.use((req, res, next) => {
    res.locals.user = req.user; 
    next();
});

app.use(flash());

app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg') || [];
  res.locals.error_msg = req.flash('error_msg') || [];
  res.locals.error = req.flash('error') || []; 
  next();
});

// ── Body parsing ──────────────────────────────────────────────
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ── Static files (public folder) ─────────────────────────────
app.use(express.static(path.join(__dirname, "public")));

// ── View engine & layouts (EJS like Razor _Layout) ───────────
app.set("view engine", "ejs");
app.use(expressLayouts);
app.set("layout", "layouts/main"); // default layout

// ── MongoDB connection ───────────────────────────────────────
mongoose
  .connect(process.env.DB_URL)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// ── Routes ───────────────────────────────────────────────────
app.use("/categories", require("./routes/categoryRoutes"));
app.use("/coverTypes", require("./routes/coverTypeRoutes"));
app.use("/products", require("./routes/productRoutes"));
app.use('/', require('./routes/homeRoutes'));
app.use("/companies", require("./routes/companyRoutes"));
app.use("/", require("./routes/auth"));
app.use("/admin/users", require("./routes/admin/users"));
app.use("/cart", require("./routes/cartRoutes"));
app.use("/orders", require("./routes/orderRoutes"));





// Home page
app.get("/", (req, res) => {
  res.render("home/index", { title: "Home" });
});

app.locals.STRIPE_PUBLISHABLE_KEY = process.env.STRIPE_PUBLISHABLE_KEY;


// ── Start server and auto-open browser ───────────────────────
const PORT = process.env.PORT || 8081;
app.listen(PORT, async () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  try {
    await open(`http://localhost:${PORT}`); // open browser automatically
  } catch (err) {
    console.error("Could not open browser:", err.message);
  }
});
