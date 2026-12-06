const express = require("express");
const router = express.Router();
const { createOrder } = require("../controllers/order");
const { authMiddleware } = require("../middlewares/authMiddleware");

router.post("/", authMiddleware, createOrder);

module.exports = router;
