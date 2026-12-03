
const express = require("express");
const mongoose = require("mongoose");
const Roll = require("../models/Roll");
const Product = require("../models/Product");
const StockTransaction = require("../models/StockTransaction");

const router = express.Router();

// GET: Retrieve all rolls
router.get("/", async (req, res) => {
  try {
    const rolls = await Roll.find()
      .populate("product", "name sku category")
      .sort({ createdAt: -1 });

    res.status(200).json(rolls);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET: Inventory summary
router.get("/summary", async (req, res) => {
  try {
    const rolls = await Roll.find();

    const availableRolls = rolls.filter(
      roll => roll.status === "Available"
    );

    const totalLength = availableRolls.reduce(
      (total, roll) => total + roll.remainingLength,
      0
    );

    res.status(200).json({
      totalRolls: availableRolls.length,
      totalLength: Number(totalLength.toFixed(2)),
      emptyRolls: rolls.filter(
        roll => roll.status === "Empty"
      ).length,
      damagedRolls: rolls.filter(
        roll => roll.status === "Damaged"
      ).length
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH: Cut tape from an individual roll
router.patch("/:id/cut", async (req, res) => {
  let session;

  try {
    const { cutLength } = req.body;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid roll ID."
      });
    }

    const lengthToCut = Number(cutLength);

    if (
      cutLength === undefined ||
      cutLength === null ||
      cutLength === "" ||
      !Number.isFinite(lengthToCut) ||
      lengthToCut <= 0
    ) {
      return res.status(400).json({
        message: "Enter a valid cutting length greater than zero."
      });
    }

    session = await mongoose.startSession();

    let result;

    await session.withTransaction(async () => {
      const roll = await Roll.findById(req.params.id)
        .session(session);

      if (!roll) {
        const error = new Error("Roll not found.");
        error.statusCode = 404;
        throw error;
      }

      if (roll.status !== "Available") {
        const error = new Error(
          "This roll is not available for cutting."
        );
        error.statusCode = 400;
        throw error;
      }

      if (lengthToCut > roll.remainingLength) {
        const error = new Error(
          `Insufficient tape. Only ${roll.remainingLength} metres remain.`
        );
        error.statusCode = 400;
        throw error;
      }

      const previousLength = roll.remainingLength;

      const newRemainingLength = Number(
        (previousLength - lengthToCut).toFixed(3)
      );

      const finalLength =
        newRemainingLength <= 0.001
          ? 0
          : newRemainingLength;

      const updated = await Roll.updateOne(
        {
          _id: roll._id,
          status: "Available",
          remainingLength: previousLength
        },
        {
          $set: {
            remainingLength: finalLength,
            status: finalLength === 0 ? "Empty" : "Available"
          }
        },
        { session }
      );

      if (updated.modifiedCount !== 1) {
        const error = new Error(
          "Roll was updated by another operation. Please try again."
        );
        error.statusCode = 409;
        throw error;
      }

      await StockTransaction.create(
        [
          {
            transactionType: "Cut",
            product: roll.product,
            roll: roll._id,
            rollCode: roll.rollCode,
            quantity: lengthToCut,
            previousLength,
            remainingLength: finalLength
          }
        ],
        { session }
      );

      result = {
        message: "Tape cutting completed successfully!",
        rollCode: roll.rollCode,
        cutLength: lengthToCut,
        previousLength,
        remainingLength: finalLength,
        status: finalLength === 0 ? "Empty" : "Available"
      };
    });

    res.status(200).json(result);

  } catch (error) {
    console.error("Tape cutting error:", error);

    res.status(error.statusCode || 500).json({
      message: error.message || "Unable to complete tape cutting."
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
});

// POST: Receive multiple rolls into inventory
router.post("/", async (req, res) => {
  let session;

  try {
    const {
      productId,
      vendorName,
      purchasePrice,
      rolls
    } = req.body;

    if (!productId || !mongoose.isValidObjectId(productId)) {
      return res.status(400).json({
        message: "Please select a valid product."
      });
    }

    if (!vendorName || !vendorName.trim()) {
      return res.status(400).json({
        message: "Vendor name is required."
      });
    }

    const price = Number(purchasePrice);

    if (!Number.isFinite(price) || price < 0) {
      return res.status(400).json({
        message: "Enter a valid purchase price."
      });
    }

    if (!Array.isArray(rolls) || rolls.length === 0) {
      return res.status(400).json({
        message: "Add at least one roll."
      });
    }

    const product = await Product.findById(productId);

    if (!product || !product.isActive) {
      return res.status(404).json({
        message: "Active product not found."
      });
    }

    const rollCodes = rolls.map(roll =>
      String(roll.rollCode || "").trim()
    );

    if (rollCodes.some(code => !code)) {
      return res.status(400).json({
        message: "Every roll must have a roll code."
      });
    }

    if (new Set(rollCodes).size !== rollCodes.length) {
      return res.status(400).json({
        message: "Duplicate roll codes found in this entry."
      });
    }

    const newRolls = [];

    for (const roll of rolls) {
      const length = Number(roll.originalLength);

      if (!Number.isFinite(length) || length <= 0) {
        return res.status(400).json({
          message: `Invalid length for roll ${roll.rollCode}.`
        });
      }

      newRolls.push({
        rollCode: String(roll.rollCode).trim(),
        product: productId,
        originalLength: length,
        remainingLength: length,
        vendorName: vendorName.trim(),
        purchasePrice: price,
        status: "Available"
      });
    }

    // Save rolls and receipt transactions together
    session = await mongoose.startSession();

    let createdRolls = [];

    await session.withTransaction(async () => {

      createdRolls = await Roll.insertMany(newRolls, {
        session
      });

      const receivedTransactions = createdRolls.map(roll => ({
        transactionType: "Received",
        product: productId,
        roll: roll._id,
        rollCode: roll.rollCode,
        quantity: roll.originalLength,
        previousLength: 0,
        remainingLength: roll.originalLength
      }));

      await StockTransaction.insertMany(
        receivedTransactions,
        { session }
      );
    });

    res.status(201).json({
      message: `${createdRolls.length} roll(s) added successfully!`,
      rolls: createdRolls
    });

  } catch (error) {
    console.error("Stock receiving error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "One or more roll codes already exist."
      });
    }

    res.status(error.statusCode || 400).json({
      message: error.message
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
});

module.exports = router;
