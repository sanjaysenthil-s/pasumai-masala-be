const mongoose = require("mongoose");
const Product = require("../models/product");
const Order = require("../models/order");
const {
  PAYMENT_METHOD,
  ORDER_STATUS,
  allowedTransitionsOfOrderStatus,
} = require("../utils/const");
const Cart = require("../models/cart");

const createOrder = async (req, res, next) => {
  let session;
  try {
    const userId = req.user_id;
    const { paymentMethod } = req.body;

    if (!PAYMENT_METHOD.includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    session = await mongoose.startSession();
    session.startTransaction();

    const cart = await Cart.findOne({ user: userId })
      .populate("user", "name phone address")
      .session(session);

    if (!cart) {
      return res.status(400).json({
        success: false,
        message: "cart not found",
      });
    }

    if (!cart.user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (!Array.isArray(cart.items) || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Order must contain at least one item",
      });
    }

    const productMap = new Map();
    for (const item of cart.items) {
      if (!item || typeof item !== "object") {
        return res.status(400).json({
          success: false,
          message: "Invalid order item",
        });
      }
      if (!mongoose.isObjectIdOrHexString(item.product)) {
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

      const productId = item.product.toString();
      //merge duplicates
      productMap.set(
        productId,
        (productMap.get(productId) || 0) + item.quantity,
      );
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
    }).session(session);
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
    const shippingAddress = {
      name: cart.user.name,
      phone: cart.user.phone,
      addressLine: cart.user.address.addressLine,
      city: cart.user.address.district,
      state: cart.user.address.state,
      pincode: cart.user.address.pincode,
    };
    const order = new Order({
      user: userId,
      items: orderItems,
      shippingAddress,
      subtotal: subTotal,
      deliveryCharge: deliveryCharge,
      totalAmount: total,
      paymentMethod,
    });

    //clear cart
    cart.items = [];
    await cart.save({ session });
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
    const page = Number(req.query.page) || 1;
    const limit = 10;
    if (!Number.isInteger(page) || page < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid page number",
      });
    }
    const skip = (page - 1) * limit;
    const [order, totalOrders] = await Promise.all([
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

const cancelAnOrder = async (req, res, next) => {
  let session;
  try {
    const userId = req.user_id;
    const orderId = req.params.orderId;

    if (!mongoose.isObjectIdOrHexString(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    session = await mongoose.startSession();
    session.startTransaction();

    const order = await Order.findOneAndUpdate(
      {
        _id: orderId,
        user: userId,
        orderStatus: "PLACED",
      },
      {
        $set: {
          orderStatus: "CANCELLED",
        },
      },
      { new: true, runValidators: true, session },
    );
    if (!order) {
      const error = new Error("Order cannot be cancelled");
      error.statusCode = 400;
      throw error;
    }

    if (!Array.isArray(order.items) || order.items.length === 0) {
      const error = new Error("Order cannot be cancelled");
      error.statusCode = 400;
      throw error;
    }

    for (const item of order.items) {
      if (
        !item.product ||
        !mongoose.isObjectIdOrHexString(item.product) ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        const error = new Error("Invalid order item data");
        error.statusCode = 400;
        throw error;
      }
    }

    for (const item of order.items) {
      const updateStock = await Product.findOneAndUpdate(
        { _id: item.product },
        { $inc: { quantityInStock: item.quantity } },
        {
          session,
        },
      );
      if (!updateStock) {
        const error = new Error("Product not found");
        error.statusCode = 400;
        throw error;
      }
    }
    order.orderStatus = "CANCELLED";
    await order.save({ session });
    await session.commitTransaction();
    return res.status(200).json({
      success: true,
      message: "order cancelled succesfully",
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

const getOrderDetails = async (req, res, next) => {
  try {
    const userId = req.user_id;
    const { orderId } = req.params;
    if (!mongoose.isObjectIdOrHexString(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Order Id is not valid",
      });
    }
    const filter = { _id: orderId };
    if (req.role !== "ADMIN") {
      filter.user = userId;
    }
    const order = await Order.findOne(filter)
      .populate("items.product", "name")
      .select(
        "items totalAmount paymentMethod paymentStatus orderStatus shippingAddress",
      );
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "no orders found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Order details fetched successfully",
      order,
    });
  } catch (error) {
    next(error);
  }
};

const getAllOrders = async (req, res, next) => {
  try {
    const limit = 10;
    const page = Number(req.query.page) || 1;
    if (!Number.isInteger(page)) {
      return res.status(400).json({
        success: false,
        message: "page is not valid number",
      });
    }
    const skip = (page - 1) * limit;

    const [orders, totalOrders] = await Promise.all([
      Order.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("user", "name email"),
      Order.countDocuments(),
    ]);

    const totalPages = Math.ceil(totalOrders / limit);

    if (orders.length === 0) {
      return res.status(200).json({
        success: true,
        message: "no orders available",
      });
    }
    return res.status(200).json({
      success: true,
      message: "orders fetched successfully",
      orders,
      pagination: {
        currentPage: page,
        totalOrders,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updatedOrderStatus = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    if (!mongoose.isObjectIdOrHexString(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid orderId",
      });
    }
    if (!ORDER_STATUS.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `${status} is not valid order status`,
      });
    }
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }
    const currentstatus = order.orderStatus;

    const isAllowed =
      allowedTransitionsOfOrderStatus[currentstatus].includes(status);
    if (!isAllowed) {
      return res.status(400).json({
        success: false,
        message: `${status} is not allowed to update`,
      });
    }
    const updateStatus = await Order.findByOneAndUpdate(
      {
        _id: orderId,
        orderStatus: currentstatus,
      },
      {
        $set: {
          orderStatus: status,
        },
      },
      { new: true, runValidators: true },
    );

    if (!updatedOrder) {
      return res.status(409).json({
        success: false,
        message: "Order status changed by another request. Please retry.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "status updated successfully",
      updateStatus,
    });
  } catch (error) {
    next(error);
  }
};
module.exports = {
  createOrder,
  getCustomerOrderHistory,
  cancelAnOrder,
  getOrderDetails,
  getAllOrders,
  updatedOrderStatus,
};
