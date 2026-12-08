const mongoose = require("mongoose");
const validator = require("validator");

const isValidName = (name) => {
  return typeof name === "string" && name.trim().length > 0;
};

const isValidProductVariant = (slug) => {
  return typeof slug === "string" && slug.trim().length > 0;
};

const isValidUserName = (name) => {
  return (
    typeof name === "string" &&
    name.trim().length > 2 &&
    name.trim().length <= 30
  );
};

const isValidUserPhone = (phone) => {
  return typeof phone === "string" && validator.isMobilePhone(phone, "en-IN");
};

const isValidUserData = (name, email, phone, password) => {
  if (!isValidUserName(name)) {
    return false;
  } else if (!isValidUserPhone(phone)) {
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

const isValidUserFieldsToUpdate = (reqBody) => {
  const allowedFields = ["name", "phone"];
  return (
    Object.keys(reqBody).length > 0 &&
    Object.keys(reqBody).every((field) => allowedFields.includes(field))
  );
};

module.exports = {
  isValidName,
  isValidProductVariant,
  isValidUserData,
  isValidLogin,
  isValidCart,
  isValidUserFieldsToUpdate,
  isValidName,
  isValidUserName,
  isValidUserPhone,
};
