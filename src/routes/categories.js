const express = require("express");
const routes = express.Router();
const { authMiddleware } = require("../middlewares/authMiddleware");
const {
  getCategories,
  createCategories,
} = require("../controllers/categories");
const adminMiddleWare = require("../middlewares/adminMiddleware");

routes.get("/", getCategories);
routes.post("/", authMiddleware, adminMiddleWare, createCategories);

module.exports = routes;
