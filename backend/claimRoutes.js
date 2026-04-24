const express = require("express");
const router = express.Router();

const {
  createClaim,
  getClaims,
  updateClaimStatus
} = require("./claimController");

router.post("/", createClaim);
router.get("/", getClaims);
router.patch("/:id/status", updateClaimStatus);

module.exports = router;