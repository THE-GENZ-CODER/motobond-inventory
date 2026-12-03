
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const productRoutes = require("./routes/productRoutes");
const rollRoutes = require("./routes/rollRoutes");
const stockTransactionRoutes = require("./routes/stockTransactionRoutes");
const vendorRoutes = require("./routes/vendorRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Product API routes
app.use("/api/products", productRoutes);
app.use("/api/rolls", rollRoutes);
app.use("/api/stock-transactions", stockTransactionRoutes);
app.use("/api/vendors", vendorRoutes);

// Test API
app.get("/", (req, res) => {
  res.json({
    message: "Motobond Industries API is running!"
  });
});

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully!");

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
  });
