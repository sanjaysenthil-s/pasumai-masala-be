const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    description: {
      type: String,
      default: "",
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    packSize: {
      value: {
        type: Number,
        default: 500,
        min: 1,
        validate: {
          validator: Number.isInteger,
          message: "Pack size must be a whole number",
        },
      },
      unit: {
        type: String,
        enum: ["g"],
        default: "g",
      },
    },
    images: [
      {
        url: {
          type: String,
          required: true,
        },
        publicId: {
          type: String,
          required: true,
        },
        alt: {
          type: String,
          default: "",
        },
      },
    ],
    isPublished: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    productType: {
      type: String,
      enum: ["own_brand", "sourced"],
      default: "own_brand",
      required: true,
    },
    sellingPrice: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: function (value) {
          return value <= this.mrp;
        },
        message: "Selling price cannot exceed MRP",
      },
    },
    mrp: {
      type: Number,
      required: true,
      min: 0,
    },
    costPrice: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: function (value) {
          return value < this.sellingPrice;
        },
        message: "Cost price should greater than Selling price",
      },
    },
    quantityInStock: {
      type: Number,
      min: 0,
      default: 0,
      validate: {
        validator: Number.isInteger,
        message: "Stock quantity must be a whole number",
      },
    },
    lowStockThreshold: {
      type: Number,
      default: 10,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Low Stock quantity must be a whole number",
      },
    },
  },
  {
    timestamps: true,
  },
);

const Product = mongoose.model("Product", productSchema);

module.exports = Product;
