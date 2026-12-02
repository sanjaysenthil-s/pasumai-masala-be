const Products = require("../models/product.model");
const Category = require("../models/categorey.model");
const { isValidProducts } = require("../utils/validation");

const getProducts = async (req, res, next) => {
  try {
    const products = await Products.find({});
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
    const {
      name,
      slug,
      description,
      category,
      images,
      isPublished,
      isActive,
      productType,
    } = req.body;
    const isValid = isValidProducts(name, slug, productType);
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
      description: description,
      category: category,
      images: images,
      isPublished: isPublished,
      isActive: isActive,
      productType: productType,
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
