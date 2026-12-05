const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();

const connectDB = require("./config/db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
connectDB();

// Authentication routes
app.use("/api/auth", require("./routes/authRoutes"));

// Transaction routes
app.use("/api/transactions", require("./routes/transactionRoutes"));

// Home route
app.get("/", (req, res) => {
  res.send("Expression Express Backend and API is in Running State!");
});

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port no. ${PORT}`);
});