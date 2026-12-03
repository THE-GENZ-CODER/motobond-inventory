
const express = require("express");
const StockTransaction = require("../models/StockTransaction");

const router = express.Router();

// GET: Retrieve all stock transactions
router.get("/", async (req, res) => {
  try {
    const { type, search } = req.query;

    const filter = {};

    // Filter by transaction type
    if (type && ["Received", "Cut"].includes(type)) {
      filter.transactionType = type;
    }

    // Search by roll code
    if (search && search.trim()) {
      filter.rollCode = {
        $regex: search.trim(),
        $options: "i"
      };
    }

    const transactions = await StockTransaction.find(filter)
      .populate("product", "name sku category")
      .populate("roll", "rollCode vendorName")
      .sort({ transactionDate: -1 });

    res.status(200).json({
      count: transactions.length,
      transactions
    });

  } catch (error) {
    console.error("Stock history error:", error);

    res.status(500).json({
      message: "Unable to retrieve stock history.",
      error: error.message
    });
  }
});

module.exports = router;
