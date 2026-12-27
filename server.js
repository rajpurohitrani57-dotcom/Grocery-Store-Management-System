
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully");
    })
    .catch((error) => {
        console.log("MongoDB Connection Error:", error);
    });

// Import Routes
const productRoutes = require("./routes/productRoutes");
const customerRoutes = require("./routes/customerRoutes");
const orderRoutes = require("./routes/orderRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const supplierRoutes = require("./routes/supplierRoutes");

// Use Routes
app.use("/api/products", productRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/suppliers", supplierRoutes);

// Home Route
app.get("/", (req, res) => {
    res.send("Grocery Store Management System API is Running!");
});

// Export Express app for Vercel
module.exports = app;

// Local development
if (require.main === module) {
    mongoose.connect(process.env.MONGO_URI)
        .then(() => console.log("MongoDB Connected Successfully"))
        .catch((error) => console.log("MongoDB Connection Error:", error));

    app.listen(5000, () => {
        console.log("Server running on port 5000");
    });
}
