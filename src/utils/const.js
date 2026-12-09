const userAllowedProductFields = [
  "name",
  "description",
  "category",
  "packSize",
  "images",
  "productType",
  "sellingPrice",
  "mrp",
  "costPrice",
];

const PAYMENT_METHOD = ["COD", "RAZORPAY"];
const ROLE = ["CUSTOMER", "ADMIN"];
const ORDER_STATUS = [
  "PLACED",
  "PROCESSING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];
const PAYMENT_STATUS = ["PENDING", "PAID", "FAILED", "REFUNDED"];

const allowedTransitionsOfOrderStatus = {
  PLACED: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

module.exports = {
  userAllowedProductFields,
  PAYMENT_METHOD,
  ROLE,
  ORDER_STATUS,
  PAYMENT_STATUS,
  allowedTransitionsOfOrderStatus,
};
