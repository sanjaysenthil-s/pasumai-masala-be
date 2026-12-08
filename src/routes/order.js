const express = require("express");
const router = express.Router();
const {
  createOrder,
  getCustomerOrderHistory,
  cancelAnOrder,
  getOrderDetails,
  getAllOrders,
} = require("../controllers/order");
const { authMiddleware } = require("../middlewares/authMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");

router.post("/", authMiddleware, createOrder);
router.get("/my-orders", authMiddleware, getCustomerOrderHistory);
router.patch("/:orderId/cancel", authMiddleware, cancelAnOrder);
router.get("/:orderId", authMiddleware, getOrderDetails);
router.get("/", authMiddleware, adminMiddleware, getAllOrders);
router.patch("/:orderId/status", authMiddleware, adminMiddleware);

module.exports = router;
