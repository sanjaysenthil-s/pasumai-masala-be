const Products = require("../models/product.model");
const Category = require("../models/category.model");
const { isValidName } = require("../utils/validation");
const { generateSlug } = require("../utils/helper");

const getProducts = async (req, res, next) => {
  try {
    const products = await Products.find({ isActive: true }).populate(
      "category",
      "name slug",
    );
    res.status(200).json({
      success: true,
      message: "products fetched successfully",
      products: products,
    });
  } catch (error) {
    next(error);
  }
};

const createProducts = async (req, res, next) => {
  try {
    const { name, category, packSize, sellingPrice, mrp, costPrice } = req.body;
    const slug = generateSlug(name);
    const isValid = isValidName(name);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "Enter valid Product data",
      });
    }
    const categorey = await Category.findOne({ _id: category, isActive: true });
    if (!categorey) {
      return res.status(400).json({
        success: false,
        message: "Categorey id is not valid",
      });
    }
    const result = await Products.create({
      name: name,
      slug: slug,
      category: category,
      packSize: packSize,
      sellingPrice: sellingPrice,
      mrp: mrp,
      costPrice: costPrice,
    });
    res.status(201).json({
      success: true,
      message: "products saved successfully",
      products: result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProducts, createProducts };
