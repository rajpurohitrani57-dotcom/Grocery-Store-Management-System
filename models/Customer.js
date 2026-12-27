
const mongoose = require("mongoose");

// Customer Address
const addressSchema = new mongoose.Schema({
    area: String,
    city: String,
    pincode: String
}, { _id: false });

// Main Customer Schema
const customerSchema = new mongoose.Schema({
    customerId: String,
    name: String,
    phone: String,
    email: String,

    address: addressSchema,

    preferredCategories: [String]
});

module.exports = mongoose.model("Customer", customerSchema,"Customers");
