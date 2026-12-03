
const express = require("express");
const router = express.Router();
const Product = require("../models/Product");

// GET: Fetch products (active, inactive, or all)
router.get("/", async (req, res) => {
  try {
    let filter = { isActive: true };

    if (req.query.status === "inactive") {
      filter = { isActive: false };
    } else if (req.query.status === "all") {
      filter = {};
    }

    const products = await Product.find(filter)
      .sort({ createdAt: -1 });

    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET: Fetch one product
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json(product);
  } catch (error) {
    res.status(400).json({ message: "Invalid product ID" });
  }
});

// POST: Add a new product
router.post("/", async (req, res) => {
  try {
    const product = new Product(req.body);
    const savedProduct = await product.save();

    res.status(201).json({
      message: "Product added successfully",
      product: savedProduct
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT: Update a product
router.put("/:id", async (req, res) => {
  try {
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({
      message: "Product updated successfully",
      product: updatedProduct
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PATCH: Deactivate a product
router.patch("/:id/deactivate", async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({
      message: "Product deactivated successfully",
      product
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});
// Reactivate a deactivated product
router.patch("/:id/activate", async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: true },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({
      message: "Product reactivated successfully!",
      product
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
