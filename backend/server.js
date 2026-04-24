const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { connectDB } = require("./db");

//  ROUTES
const lostRoutes = require("./lostRoutes");
const foundRoutes = require("./foundRoutes");
const claimRoutes = require("./claimRoutes");
const notificationRoutes = require("./notificationRoutes");

const app = express();

// IMPORTANT (for large image/base64 upload)
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

app.use(cors());

// API ROUTES
app.use("/api/lost-items", lostRoutes);
app.use("/api/found-items", foundRoutes);
app.use("/api/claims", claimRoutes);
app.use("/api/notifications", notificationRoutes);

// TEST ROUTE
app.get("/", (req, res) => {
  res.send("API is running...");
});

// PORT
const PORT = process.env.PORT || 5000;

// START SERVER AFTER DB CONNECT
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(` Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error(" DB connection failed:", err);
  });