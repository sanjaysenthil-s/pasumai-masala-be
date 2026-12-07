const express = require("express");
const router = express.Router();

const {
  getProducts,
  createProducts,
  getProductBySlug,
  updateProduct,
  updateProductStatus,
  addProductStock,
  getInventory,
  getLowStockProducts,
} = require("../controllers/products");
const { authMiddleware } = require("../middlewares/authMiddleware");
const adminMiddleWare = require("../middlewares/adminMiddleware");

router.get("/", getProducts);
router.get("/low-stocks", authMiddleware, adminMiddleWare, getLowStockProducts);
router.get("/inventory", authMiddleware, adminMiddleWare, getInventory);
router.get("/:slug", getProductBySlug);
router.post("/", authMiddleware, adminMiddleWare, createProducts);
router.patch("/:id", authMiddleware, adminMiddleWare, updateProduct);
router.patch(
  "/:id/status",
  authMiddleware,
  adminMiddleWare,
  updateProductStatus,
);
router.patch("/:id/stock", authMiddleware, adminMiddleWare, addProductStock);

module.exports = router;
