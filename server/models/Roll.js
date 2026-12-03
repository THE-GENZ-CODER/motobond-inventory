
const mongoose = require("mongoose");

const rollSchema = new mongoose.Schema(
  {
    rollCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    originalLength: {
      type: Number,
      required: true,
      min: 0.01,
    },

    remainingLength: {
      type: Number,
      required: true,
      min: 0,
    },

    vendorName: {
      type: String,
      required: true,
      trim: true,
    },

    purchasePrice: {
      type: Number,
      required: true,
      min: 0,
    },

    purchaseDate: {
      type: Date,
      default: Date.now,
    },

    status: {
      type: String,
      enum: ["Available", "Empty", "Damaged"],
      default: "Available",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Roll", rollSchema);
