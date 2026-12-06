const express = require("express");
const cookieParser = require("cookie-parser");
const productRoutes = require("./routes/products");
const categoryRoutes = require("./routes/categories");
const orderRoutes = require("./routes/order");
const userRoutes = require("./routes/user");
const { authMiddleware } = require("./middlewares/authMiddleware");

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use("/api/v1/users", userRoutes);

app.use("/", authMiddleware);

app.use("/api/v1/products", productRoutes);
app.use("/api/v1/categories", categoryRoutes);
app.use("/api/v1/orders", orderRoutes);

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
