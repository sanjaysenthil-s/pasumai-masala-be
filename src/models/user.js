const mongoose = require("mongoose");
const validator = require("validator");
const jwt = require("jsonwebtoken");
const { ROLE } = require("../utils/const");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      minLength: 2,
      maxLength: 30,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      validate: {
        validator: (value) => validator.isMobilePhone(value, "en-IN"),
        message: "Please enter a valid phone number",
      },
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      validate: {
        validator: (value) => validator.isEmail(value),
        message: "Please enter a valid email address",
      },
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      validate: {
        validator: (value) => validator.isStrongPassword(value),
        message: "Password must be strong",
      },
      select: false,
    },
    address: {
      addressLine: {
        type: String,
        trim: true,
      },
      district: {
        type: String,
        trim: true,
      },
      state: {
        type: String,
        trim: true,
      },
      pincode: {
        type: String,
        trim: true,
      },
    },
    role: {
      type: String,
      enum: ROLE,
      required: true,
      default: "CUSTOMER",
    },
  },
  { timestamps: true },
);
userSchema.methods.getJWT = function () {
  const token = jwt.sign(
    { id: this._id, role: this.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" },
  );
  return token;
};

const User = mongoose.model("User", userSchema);

module.exports = User;
