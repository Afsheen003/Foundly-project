const express = require("express");
const router = express.Router();

const {
  createLostItem,
  getLostItems,
  updateLostItemStatus,
  deleteLostItem
} = require("./lostController");

router.post("/", createLostItem);
router.get("/", getLostItems);
router.patch("/:id/status", updateLostItemStatus);
router.delete("/:id", deleteLostItem);

module.exports = router;