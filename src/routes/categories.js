const express = require("express");
const routes = express.Router();
const { authMiddleware } = require("../middlewares/authMiddleware");
const {
  getCategories,
  createCategories,
} = require("../controllers/categories");

routes.get("/", getCategories);
routes.post("/", authMiddleware, createCategories);

module.exports = routes;
