const express = require("express");
const router = express.Router();

const {
  getProducts,
  createProducts,
  getProductBySlug,
  updateProduct,
  updateProductStatus,
} = require("../controllers/products");

router.get("/", getProducts);
router.get("/:slug", getProductBySlug);
router.post("/", createProducts);
router.patch("/:id", updateProduct);
router.patch("/:id/status", updateProductStatus);
module.exports = router;
