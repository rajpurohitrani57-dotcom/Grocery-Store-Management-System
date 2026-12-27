
const mongoose = require("mongoose");

// Supplier Address
const addressSchema = new mongoose.Schema({
    area: String,
    city: String
}, { _id: false });

// Main Supplier Schema
const supplierSchema = new mongoose.Schema({
    supplierId: String,
    name: String,
    phone: String,
    email: String,

    address: addressSchema,

    suppliedProducts: [String]
});

module.exports = mongoose.model("Supplier", supplierSchema,"Suppliers");
