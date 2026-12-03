const express = require("express");
const productRoutes = require("./routes/products");
const categoryRoutes = require("./routes/categories");
// const productVariantRoutes = require("./routes/productVariant");

const app = express();

app.use(express.json());

app.use("/api/v1/products", productRoutes);
app.use("/api/v1/categories", categoryRoutes);
// app.use("/api/v1/productVariant", productVariantRoutes);

// 404 middleware
app.use("/", (req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// centralised error-handling
app.use("/", (err, req, res, next) => {
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error",
  });
});
module.exports = app;
