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

module.exports = {
  userAllowedProductFields,
  PAYMENT_METHOD,
  ROLE,
};
