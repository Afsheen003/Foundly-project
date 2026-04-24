const express = require("express");
const router = express.Router();
const { registerUser, getUsers } = require("./userController");

router.post("/register", registerUser);
router.get("/", getUsers);

module.exports = router;