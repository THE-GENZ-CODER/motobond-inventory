
const express = require("express");
const router = express.Router();
const Vendor = require("../models/Vendor");

// GET: Fetch all vendors
router.get("/", async (req, res) => {
  try {
    const vendors = await Vendor.find().sort({ createdAt: -1 });
    res.status(200).json(vendors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET: Fetch one vendor
router.get("/:id", async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);

    if (!vendor) {
      return res.status(404).json({ message: "Vendor not found" });
    }

    res.status(200).json(vendor);
  } catch (error) {
    res.status(400).json({ message: "Invalid vendor ID" });
  }
});

// POST: Add a new vendor
router.post("/", async (req, res) => {
  try {
    const vendor = new Vendor(req.body);
    const savedVendor = await vendor.save();

    res.status(201).json({
      message: "Vendor added successfully",
      vendor: savedVendor
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT: Update a vendor
router.put("/:id", async (req, res) => {
  try {
    const updatedVendor = await Vendor.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedVendor) {
      return res.status(404).json({ message: "Vendor not found" });
    }

    res.status(200).json({
      message: "Vendor updated successfully",
      vendor: updatedVendor
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE: Remove a vendor
router.delete("/:id", async (req, res) => {
  try {
    const deletedVendor = await Vendor.findByIdAndDelete(req.params.id);

    if (!deletedVendor) {
      return res.status(404).json({ message: "Vendor not found" });
    }

    res.status(200).json({
      message: "Vendor deleted successfully"
    });
  } catch (error) {
    res.status(400).json({ message: "Invalid vendor ID" });
  }
});

module.exports = router;
