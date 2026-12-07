const express = require("express");
const {
  createCart,
  getCartData,
  updateCartQuantity,
  removeCart,
} = require("../controllers/cart");
const router = express.Router();

router.post("/", createCart);
router.get("/", getCartData);
router.patch("/:productId", updateCartQuantity);
router.delete("/:productId", removeCart);

module.exports = router;
