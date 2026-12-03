
require("dotenv").config();

const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const mongoose = require("mongoose");

const Product = require("./models/Product");
const Vendor = require("./models/Vendor");
const Roll = require("./models/Roll");
const StockTransaction = require("./models/StockTransaction");

const sampleProducts = [
  {
    name: "Automotive PVC Tape",
    sku: "MB-SEED-AUTO-001",
    category: "Automotive Tape",
    type: "PVC",
    width: 24,
    thickness: 0.15,
    brand: "Motobond",
    standardRollLength: 100,
    purchasePrice: 120,
    sellingPrice: 180,
    minimumStock: 100,
    isActive: true
  },
  {
    name: "Industrial Masking Tape",
    sku: "MB-SEED-MASK-001",
    category: "Masking Tape",
    type: "Paper",
    width: 24,
    thickness: 0.13,
    brand: "Motobond",
    standardRollLength: 50,
    purchasePrice: 80,
    sellingPrice: 120,
    minimumStock: 75,
    isActive: true
  },
  {
    name: "Double Sided Foam Tape",
    sku: "MB-SEED-FOAM-001",
    category: "Double Sided Tape",
    type: "Foam",
    width: 12,
    thickness: 1,
    brand: "Motobond",
    standardRollLength: 25,
    purchasePrice: 150,
    sellingPrice: 220,
    minimumStock: 50,
    isActive: true
  }
];

const sampleVendors = [
  {
    name: "Prime Industrial Supplies",
    contactPerson: "Arun Kumar",
    phone: "9000000001",
    email: "prime@example.com",
    address: "Chennai, Tamil Nadu"
  },
  {
    name: "National Tape Distributors",
    contactPerson: "Karthik",
    phone: "9000000002",
    email: "national@example.com",
    address: "Coimbatore, Tamil Nadu"
  }
];

async function seedDatabase() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from the server .env file.");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected.");

    // Insert products without duplicating existing sample SKUs.
    for (const productData of sampleProducts) {
      await Product.updateOne(
        { sku: productData.sku },
        { $setOnInsert: productData },
        { upsert: true }
      );
    }

    // Insert vendors without duplicating sample vendor names.
    for (const vendorData of sampleVendors) {
      await Vendor.updateOne(
        { name: vendorData.name },
        { $setOnInsert: vendorData },
        { upsert: true }
      );
    }

    const products = await Product.find({
      sku: { $in: sampleProducts.map(item => item.sku) }
    });

    const rollsToCreate = [
      {
        rollCode: "MB-SEED-ROLL-001",
        productSku: "MB-SEED-AUTO-001",
        originalLength: 100,
        remainingLength: 100,
        vendorName: "Prime Industrial Supplies",
        purchasePrice: 120
      },
      {
        rollCode: "MB-SEED-ROLL-002",
        productSku: "MB-SEED-AUTO-001",
        originalLength: 100,
        remainingLength: 65,
        vendorName: "Prime Industrial Supplies",
        purchasePrice: 120
      },
      {
        rollCode: "MB-SEED-ROLL-003",
        productSku: "MB-SEED-MASK-001",
        originalLength: 50,
        remainingLength: 50,
        vendorName: "National Tape Distributors",
        purchasePrice: 80
      },
      {
        rollCode: "MB-SEED-ROLL-004",
        productSku: "MB-SEED-FOAM-001",
        originalLength: 25,
        remainingLength: 25,
        vendorName: "National Tape Distributors",
        purchasePrice: 150
      }
    ];

    for (const rollData of rollsToCreate) {
      const existingRoll = await Roll.findOne({
        rollCode: rollData.rollCode
      });

      if (existingRoll) {
        console.log(`Roll already exists: ${rollData.rollCode}`);
        continue;
      }

      const product = products.find(
        item => item.sku === rollData.productSku
      );

      if (!product) {
        throw new Error(`Product not found: ${rollData.productSku}`);
      }

      const roll = await Roll.create({
        rollCode: rollData.rollCode,
        product: product._id,
        originalLength: rollData.originalLength,
        remainingLength: rollData.remainingLength,
        vendorName: rollData.vendorName,
        purchasePrice: rollData.purchasePrice,
        status: "Available"
      });

      // Record the original stock receipt.
      await StockTransaction.create({
        transactionType: "Received",
        product: product._id,
        roll: roll._id,
        rollCode: roll.rollCode,
        quantity: roll.originalLength,
        previousLength: 0,
        remainingLength: roll.originalLength
      });

      // Record a sample cut for the second roll.
      if (roll.rollCode === "MB-SEED-ROLL-002") {
        await StockTransaction.create({
          transactionType: "Cut",
          product: product._id,
          roll: roll._id,
          rollCode: roll.rollCode,
          quantity: 35,
          previousLength: 100,
          remainingLength: 65
        });
      }

      console.log(`Created sample roll: ${roll.rollCode}`);
    }

    console.log("\nSample database data is ready!");
    console.log(`Products checked: ${products.length}`);
    console.log(`Vendors checked: ${sampleVendors.length}`);
  } catch (error) {
    console.error("Sample data setup failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
