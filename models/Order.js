
const mongoose = require("mongoose");

// Customer details inside an order
const customerSchema = new mongoose.Schema({
    name: String,
    city: String
}, { _id: false });

// Products inside an order
const orderProductSchema = new mongoose.Schema({
    productName: String,
    quantity: Number,
    price: Number
}, { _id: false });

// Main Order Schema
const orderSchema = new mongoose.Schema({
    orderId: String,
    customerId: String,

    customer: customerSchema,

    products: [orderProductSchema],

    totalAmount: Number,
    orderDate: String,
    paymentStatus: String
});

module.exports = mongoose.model("Order", orderSchema,"Orders");
