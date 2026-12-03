const ProductVariant = require("../models/productVariant.model");
const Product = require("../models/product.model");
const { isValidProductVariant } = require("../utils/validation");

const createProductVariant = async (req, res, next) => {
  try {
    const { productId, sku, packSize, sellingPrice, mrp, costPrice } = req.body;
    const isValidProduct = await Product.findOne({
      _id: productId,
      isActive: true,
    });
    if (!isValidProduct) {
      return res.status(400).json({
        succeess: false,
        message: "Enter valid productId",
      });
    }
    const isValidSKU = isValidProductVariant(sku);
    if (!isValidSKU) {
      return res.status(400).json({
        succeess: false,
        message: "Enter valid sku",
      });
    }
    const result = await ProductVariant.create({
      productId: productId,
      sku: sku,
      packSize: packSize,
      sellingPrice: sellingPrice,
      mrp: mrp,
      costPrice: costPrice,
    });
    res.status(201).json({
      succeess: true,
      message: "Product Variant data saved successfully",
      productVariant: result,
    });
  } catch (error) {
    next(error);
  }
};

const getProductVariant = async (req, res, next) => {
  try {
    const result = await ProductVariant.find({ isActive: true });
    res.status(200).json({
      succeess: true,
      message: "Product Variant data fetched successfully",
      productVariant: result,
    });
  } catch (error) {
    next(error);
  }
};
module.exports = {
  createProductVariant,
  getProductVariant,
};
