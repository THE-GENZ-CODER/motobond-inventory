
const mongoose = require("mongoose");

const stockTransactionSchema = new mongoose.Schema(
  {
   transactionType: {
  type: String,
  enum: ["Received", "Cut", "Adjustment"],
  required: true
},

    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true
    },

    roll: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Roll",
      required: true
    },

    rollCode: {
      type: String,
      required: true,
      trim: true
    },

    quantity: {
      type: Number,
      required: true,
      min: 0.01
    },

    previousLength: {
      type: Number,
      required: true,
      min: 0
    },

    remainingLength: {
      type: Number,
      required: true,
      min: 0
    },

    transactionDate: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "StockTransaction",
  stockTransactionSchema
);
