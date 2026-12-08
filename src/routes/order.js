const express = require("express");
const router = express.Router();
const {
  createOrder,
  getCustomerOrderHistory,
} = require("../controllers/order");
const { authMiddleware } = require("../middlewares/authMiddleware");

router.post("/", authMiddleware, createOrder);
router.get("/my-orders", authMiddleware, getCustomerOrderHistory);

module.exports = router;
