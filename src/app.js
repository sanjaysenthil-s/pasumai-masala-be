const express = require("express");
const getProducts = require("./routes/products");
const getCategories = require("./routes/categories");
const createCategories = require("./routes/categories");
const createProducts = require("./routes/products");
const createProductVariant = require("./routes/productVariant");
const getProductVariant = require("./routes/productVariant");

const app = express();

app.use(express.json());

app.use("/api/v1/getProducts", getProducts);
app.use("/api/v1/getCategories", getCategories);
app.use("/api/v1/getProductVariant", getProductVariant);
app.use("/api/createCategories", createCategories);
app.use("/api/v1/createProducts", createProducts);
app.use("/api/v1/createProductVariant", createProductVariant);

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
