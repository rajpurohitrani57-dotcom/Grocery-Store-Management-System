
const mongoose = require("mongoose");

// Category Details
const detailsSchema = new mongoose.Schema({
    aisle: String,
    storage: String
}, { _id: false });

// Main Category Schema
const categorySchema = new mongoose.Schema({
    categoryId: String,
    categoryName: String,
    description: String,

    details: detailsSchema,

    products: [String]
});

module.exports = mongoose.model("Category", categorySchema, "Categories");
