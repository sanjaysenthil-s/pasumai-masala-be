const mongoose = require("mongoose");
const Product = require("../models/product.model");
const Order = require("../models/order.model");
const { PAYMENT_METHOD } = require("../utils/const");

const createOrder = async (req, res, next) => {
  let session;
  try {
    const { items, shippingAddress, paymentMethod } = req.body;
    const userId = req.user_id;
    if (!PAYMENT_METHOD.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }
    const productMap = new Map();
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Order must contain at least one item",
      });
    }
    for (const item of items) {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order item",
        });
      }
      if (!mongoose.isObjectIdOrHexString(item.productId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID",
        });
      }
      if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
        return res.status(400).json({
          success: false,
          message: "Quantity must be a positive integer",
        });
      }
      //merge duplicates
      if (productMap.has(item.productId)) {
        productMap.set(
          item.productId,
          productMap.get(item.productId) + item.quantity,
        );
      } else {
        productMap.set(item.productId, item.quantity);
      }
    }
    const productData = Array.from(productMap, ([productId, quantity]) => ({
      productId,
      quantity,
    }));
    const productIds = productData.map((item) => item.productId);
    const products = await Product.find({
      _id: {
        $in: productIds,
      },
    });
    // don't trust db as return same no product for same no of product id's
    if (productIds.length !== products.length) {
      return res.status(404).json({
        success: false,
        message: "One or more products were not found",
      });
    }
    const orderItems = [];
    for (const product of products) {
      const requestedItem = productData.find(
        (item) => item.productId === product._id.toString(),
      );
      if (!requestedItem) {
        return res.status(400).json({
          success: false,
          message: "Invalid order item",
        });
      }
      if (!product.isActive || !product.isPublished) {
        return res.status(409).json({
          success: false,
          message: `${product.name} is unavailable`,
        });
      }
      if (product.quantityInStock < requestedItem.quantity) {
        return res.status(409).json({
          success: false,
          message: `Insufficient stock for ${product.name}`,
          requestedQuantity: requestedItem.quantity,
          availableQuantity: product.quantityInStock,
        });
      }
      const orderItem = {
        product: product._id,
        name: product.name,
        quantity: requestedItem.quantity,
        price: product.sellingPrice,
        total: requestedItem.quantity * product.sellingPrice,
      };
      orderItems.push(orderItem);
    }
    session = await mongoose.startSession();
    session.startTransaction();
    for (const item of productData) {
      const updateProduct = await Product.findOneAndUpdate(
        {
          _id: item.productId,
          quantityInStock: { $gte: item.quantity },
          isActive: true,
          isPublished: true,
        },
        { $inc: { quantityInStock: -item.quantity } },
        { returnDocument: "after", session },
      );
      if (!updateProduct) {
        await session.abortTransaction();
        return res.status(409).json({
          success: false,
          message: `Product unavailable or insufficient stock`,
        });
      }
    }
    const subTotal = orderItems.reduce((acc, item) => acc + item.total, 0);
    const deliveryCharge = subTotal >= 500 ? 0 : 40;
    const total = subTotal + deliveryCharge;
    const order = new Order({
      user: userId,
      items: orderItems,
      shippingAddress: shippingAddress,
      subtotal: subTotal,
      deliveryCharge: deliveryCharge,
      totalAmount: total,
      paymentMethod,
    });
    await order.save({ session });
    await session.commitTransaction();

    return res.status(201).json({
      success: true,
      message: "order created successfully",
      orderDetails: order,
    });
  } catch (error) {
    if (session?.inTransaction()) {
      await session.abortTransaction();
    }
    next(error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

const getCustomerOrderHistory = async (req, res, next) => {
  try {
    const userId = req.user_id;
    const page = Number(req.query.page) ?? 1;
    const limit = 10;
    if (!Number.isInteger(page) || page < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid page number",
      });
    }
    const skip = (page - 1) * limit;
    const [order, totalOrders] = await promise.all([
      Order.find({ user: userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select("totalAmount paymentStatus orderStatus"),
      Order.countDocuments({ user: userId }),
    ]);

    const totalPages = Math.ceil(totalOrders / limit);
    const pagination = {
      currentPage: page,
      limit,
      totalOrders,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    };
    return res.status(200).json({
      success: true,
      message: "order history fetched successfully",
      order,
      pagination,
    });
  } catch (error) {
    next(error);
  }
};
module.exports = { createOrder, getCustomerOrderHistory };
