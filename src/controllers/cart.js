const Product = require("../models/product.model");
const Cart = require("../models/cart.model");
const { isValidCart } = require("../utils/validation");
const mongoose = require("mongoose");

const createCart = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    const userId = req.user_id;

    const isValid = isValidCart(productId, quantity);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "please send valid product",
      });
    }

    const product = await Product.findOne({
      _id: productId,
      isActive: true,
      isPublished: true,
    });
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "product is not available",
      });
    }
    const cart = await Cart.findOne({ user: userId });

    if (cart) {
      const existingItem = cart.items.find(
        (item) => item.product.toString() === productId,
      );

      const totalQuantity = existingItem
        ? existingItem.quantity + quantity
        : quantity;

      if (totalQuantity > product.quantityInStock) {
        return res.status(400).json({
          success: false,
          message: "Requested quantity exceeds available stock",
        });
      }

      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        cart.items.push({
          product: productId,
          quantity: quantity,
        });
      }

      await cart.save();
      return res.status(200).json({
        success: true,
        message: "product added successfully",
        cart,
      });
    }

    if (quantity > product.quantityInStock) {
      return res.status(400).json({
        success: false,
        message: "Requested quantity exceeds available stock",
      });
    }
    const newCart = new Cart({
      user: userId,
      items: [
        {
          product: productId,
          quantity: quantity,
        },
      ],
    });
    await newCart.save();

    return res.status(201).json({
      success: true,
      message: "product added successfully",
      cart: newCart,
    });
  } catch (error) {
    next(error);
  }
};

const getCartData = async (req, res, next) => {
  try {
    const userId = req.user_id;
    const cartData = await Cart.findOne({ user: userId }).populate(
      "items.product",
      "name images",
    );
    if (!cartData) {
      return res.status(200).json({
        success: false,
        message: "cart is empty",
      });
    }
    return res.status(200).json({
      success: true,
      message: "cart data fetched successfully",
      cart: cartData,
    });
  } catch (error) {
    next(error);
  }
};

const updateCartQuantity = async (req, res, next) => {
  try {
    const userId = req.user_id;
    const productId = req.params.productId;
    const { quantity } = req.body;
    const isValid = isValidCart(productId, quantity);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "please send valid product",
      });
    }
    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "no cart is available",
      });
    }
    const existingProduct = cart.items.find(
      (item) => item.product.toString() === productId,
    );
    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart",
      });
    }
    const product = await Product.findOne({
      _id: productId,
      isActive: true,
      isPublished: true,
    });
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product is currently unavailable",
      });
    }
    if (quantity > product.quantityInStock) {
      return res.status(400).json({
        success: false,
        message: "Requested quantity exceeds available stock",
      });
    }
    existingProduct.quantity = quantity;
    await cart.save();
    return res.status(200).json({
      success: true,
      message: "Product added successfully",
      cart,
    });
  } catch (error) {
    next(error);
  }
};

const removeCart = async (req, res, next) => {
  try {
    const productId = req.params.productId;
    const userId = req.user_id;
    if (
      typeof productId !== "string" ||
      !mongoose.isObjectIdOrHexString(productId)
    ) {
      return res.status(400).json({
        success: false,
        message: "please send valid product",
      });
    }
    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "no cart is available",
      });
    }
    const updateProduct = cart.items.filter(
      (item) => item.product.toString() !== productId,
    );
    if (updateProduct.length === cart.items.length) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart",
      });
    }
    cart.items = updateProduct;
    await cart.save();
    return res.status(200).json({
      success: true,
      message: "Product removed successfully",
    });
  } catch (error) {
    next(error);
  }
};

const clearCart = async (req, res, next) => {
  try {
    const userId = req.user_id;
    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "No cart is available",
      });
    }
    cart.items = [];
    await cart.save();
    return res.status(200).json({
      success: true,
      message: "Cart cleared successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createCart,
  getCartData,
  updateCartQuantity,
  removeCart,
  clearCart,
};
