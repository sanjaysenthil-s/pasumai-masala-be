const express = require("express");
const routes = express.Router();

const {
  getCategories,
  createCategories,
} = require("../controllers/categories");

routes.get("/", getCategories);
routes.post("/", createCategories);

module.exports = routes;
