
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    sku: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true
    },

    category: {
      type: String,
      required: true
    },

    type: {
      type: String,
      required: true
    },

    width: {
      type: Number,
      required: true,
      min: 0
    },

    thickness: {
      type: Number,
      required: true,
      min: 0
    },

    brand: {
      type: String,
      required: true
    },

    standardRollLength: {
      type: Number,
      required: true,
      min: 0
    },

    purchasePrice: {
      type: Number,
      required: true,
      min: 0
    },

    sellingPrice: {
      type: Number,
      required: true,
      min: 0
    },

    minimumStock: {
      type: Number,
      required: true,
      min: 0
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Product", productSchema);
