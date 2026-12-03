const Products = require("../models/product.model");
const Category = require("../models/category.model");
const { isValidName } = require("../utils/validation");
const { generateSlug } = require("../utils/helper");
const { userAllowedProductFields } = require("../utils/const");
const { mongoose } = require("mongoose");

const getProducts = async (req, res, next) => {
  try {
    const products = await Products.find({
      isActive: true,
      isPublished: true,
    })
      .populate("category", "name slug")
      .select("-costPrice -lowStockThreshold -productType -quantityInStock");
    res.status(200).json({
      success: true,
      message: "products fetched successfully",
      products,
    });
  } catch (error) {
    next(error);
  }
};

const createProducts = async (req, res, next) => {
  try {
    const {
      name,
      category,
      description,
      images,
      productType,
      packSize,
      sellingPrice,
      mrp,
      costPrice,
    } = req.body;
    const isValid = isValidName(name);
    const slug = generateSlug(name);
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
      description: description,
      images: images,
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

const getProductBySlug = async (req, res, next) => {
  try {
    const product = await Products.findOne({
      slug: req.params.slug,
      isPublished: true,
      isActive: true,
    })
      .populate("category", "name slug")
      .select("-costPrice -lowStockThreshold -productType -quantityInStock");
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }
    res.status(200).json({
      success: true,
      message: "Product data fetched successfully",
      product,
    });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const id = req.params.id;
    const updatedData = {};
    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product id",
      });
    }
    for (const key of Object.keys(req.body)) {
      if (userAllowedProductFields.includes(key)) {
        updatedData[key] = req.body[key];
      }
    }
    if (Object.keys(updatedData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }
    // cross-field-verification
    const existingProduct = await Products.findById(id);
    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: "Invalid product id",
      });
    }
    if (
      typeof updatedData.name !== "string" &&
      updatedData.name !== undefined
    ) {
      if (!updatedData.name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Product name cannot be empty",
        });
      }
      updatedData.slug = generateSlug(updatedData.name);
    }
    const finalSellingPrice =
      updatedData.sellingPrice ?? existingProduct.sellingPrice;
    const finalMRP = updatedData.mrp ?? existingProduct.mrp;

    if (finalSellingPrice > finalMRP) {
      return res.status(400).json({
        success: false,
        message: "Selling price cannot exceed MRP",
      });
    }
    const product = await Products.findByIdAndUpdate(id, updatedData, {
      new: true,
      runValidators: true,
    });
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "product not found",
      });
    }
    res.status(200).json({
      success: true,
      message: "product updated successfuly",
      product,
    });
  } catch (error) {
    next(error);
  }
};

const updateProductStatus = async (req, res, next) => {
  try {
    const id = req.params.id;
    const { status } = req.body;
    if (!mongoose.isObjectIdOrHexString(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product id",
      });
    }
    if (typeof status !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Status must be a boolean",
      });
    }
    const existingProduct = await Products.findById(id);
    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: "Invalid product id",
      });
    }
    if (existingProduct.isActive === status) {
      return res.status(200).json({
        success: true,
        message: "Product status is already up to date",
        product: existingProduct,
      });
    }
    existingProduct.isActive = status;
    await existingProduct.save();
    res.status(200).json({
      success: true,
      message: "product updated successfuly",
      product: existingProduct,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  createProducts,
  getProductBySlug,
  updateProduct,
  updateProductStatus,
};
