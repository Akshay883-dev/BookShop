// models/companyModel.js
const mongoose = require("mongoose");

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    streetAddress: { type: String , required: true },
    city: { type: String , required: true },
    state: { type: String , required: true },
    postalCode: { type: String , required: true },
    phoneNumber: { type: String , required: true },
    isAuthorizedCompany: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Company", companySchema);