const mongoose = require("mongoose");
const validator = require("validator");
const isValidName = (name) => {
  return typeof name === "string" && name.trim().length > 0;
};

const isValidProductVariant = (slug) => {
  return typeof slug === "string" && slug.trim().length > 0;
};

const isValidUserData = (name, email, phone, password) => {
  if (
    typeof name !== "string" ||
    name.trim().length < 2 ||
    name.trim().length > 30
  ) {
    return false;
  } else if (
    typeof phone !== "string" ||
    !validator.isMobilePhone(phone, "en-IN")
  ) {
    return false;
  } else if (typeof email !== "string" || !validator.isEmail(email)) {
    return false;
  } else if (
    typeof password !== "string" ||
    !validator.isStrongPassword(password)
  ) {
    return false;
  } else {
    return true;
  }
};

const isValidLogin = (email, password) => {
  if (typeof email !== "string" || typeof password !== "string") {
    return false;
  }
  email = email.trim().toLowerCase();
  return validator.isEmail(email) && password.length > 0;
};

const isValidCart = (id, quantity) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return false;
  } else if (
    typeof quantity !== "number" ||
    !Number.isInteger(quantity) ||
    quantity <= 0
  ) {
    return false;
  } else {
    return true;
  }
};
module.exports = {
  isValidName,
  isValidProductVariant,
  isValidUserData,
  isValidLogin,
  isValidCart,
};
