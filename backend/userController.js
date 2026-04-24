const { getDB } = require("./db");

async function registerUser(req, res) {
  try {
    const db = getDB();

    const user = {
      fullName: req.body.fullName,
      email: req.body.email,
      password: req.body.password,
      role: req.body.role || "user",
      createdAt: new Date()
    };

    const existingUser = await db.collection("users").findOne({ email: user.email });

    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const result = await db.collection("users").insertOne(user);

    res.status(201).json({
      message: "User registered successfully",
      userId: result.insertedId
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to register user",
      error: error.message
    });
  }
}

async function getUsers(req, res) {
  try {
    const db = getDB();
    const users = await db.collection("users").find().sort({ createdAt: -1 }).toArray();
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch users",
      error: error.message
    });
  }
}

module.exports = { registerUser, getUsers };