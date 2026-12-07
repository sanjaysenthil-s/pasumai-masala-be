const express = require("express");
const {
  createCart,
  getCartData,
  updateCartQuantity,
  removeCart,
  clearCart,
} = require("../controllers/cart");
const { authMiddleware } = require("../middlewares/authMiddleware");
const router = express.Router();

router.post("/", authMiddleware, createCart);
router.get("/", authMiddleware, getCartData);
router.patch("/:productId", authMiddleware, updateCartQuantity);
router.delete("/:productId", authMiddleware, removeCart);
router.delete("/", authMiddleware, clearCart);

module.exports = router;
