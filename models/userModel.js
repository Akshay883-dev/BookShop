// models/userModel.js
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  streetAddress: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  postalCode: { type: String, required: true },
  phoneNumber: { type: String, required: true },

  companyId: { type: mongoose.Schema.Types.ObjectId, ref: "Company" },

  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },

  role: {
    type: String,
    enum: ["Admin", "Employee User", "Company User", "Individual User"],
    default: "Individual User"
  },
  lockoutEnd: { type: Date, default: null }, // for lock/unlock
  // models/userModel.js (add fields)
  googleId: { type: String, default: null },
  facebookId: { type: String, default: null },
  emailConfirmed: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
