const { MongoClient } = require("mongodb");
require("dotenv").config();

const uri = process.env.MONGO_URI;
const client = new MongoClient(uri);

let db;

//  CONNECT TO MONGODB
async function connectDB() {
  try {
    await client.connect();

    db = client.db(process.env.DB_NAME);

    console.log(" MongoDB connected successfully");
    console.log(" Database:", process.env.DB_NAME);

  } catch (error) {
    console.error(" MongoDB connection failed:", error.message);
    process.exit(1);
  }
}

//  GET DATABASE INSTANCE
function getDB() {
  if (!db) {
    throw new Error(" Database not connected yet. Call connectDB() first.");
  }
  return db;
}

module.exports = { connectDB, getDB };