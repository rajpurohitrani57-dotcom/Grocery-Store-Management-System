
const mongoose = require("mongoose");

// Supplier details
const supplierSchema = new mongoose.Schema({
    name: String,
    location: String,
    contact: String
}, { _id: false });

// Nutrition details
const nutritionSchema = new mongoose.Schema({
    calories: Number,
    protein: String,
    fat: String
}, { _id: false });

// Product reviews
const reviewSchema = new mongoose.Schema({
    customer: String,
    rating: Number,
    comment: String
});

// Main Product Schema
const productSchema = new mongoose.Schema({
    name: String,
    brand: String,
    category: String,
    price: Number,
    stock: Number,
    unit: String,
    sku: String,
    manufacturingDate: String,
    expiryDate: String,

    supplier: supplierSchema,

    tags: [String],

    nutrition: nutritionSchema,

    reviews: [reviewSchema],

    isAvailable: Boolean
});


module.exports = mongoose.model("Product", productSchema, "Products");