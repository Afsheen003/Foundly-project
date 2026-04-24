const express = require("express");
const router = express.Router();

const {
  createFoundItem,
  getFoundItems,
  updateFoundItemStatus,
  deleteFoundItem
} = require("./foundController");

router.post("/", createFoundItem);
router.get("/", getFoundItems);

router.patch("/:id/status", updateFoundItemStatus);
router.delete("/:id", deleteFoundItem);

module.exports = router;