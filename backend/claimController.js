const { ObjectId } = require("mongodb");
const { getDB } = require("./db");

async function createClaim(req, res) {
  try {
    const db = getDB();

    const itemId = req.body.itemId;
    const userEmail = String(req.body.userEmail || "").toLowerCase();

    const existingClaim = await db.collection("claims").findOne({
      itemId: itemId,
      userEmail: userEmail,
      status: { $in: ["Pending", "Approved"] }
    });

    if (existingClaim) {
      return res.status(409).json({
        message: "You have already claimed this item."
      });
    }

    const claim = {
      itemId: itemId,
      itemName: req.body.itemName,
      userName: req.body.userName,
      userEmail: userEmail,
      description: req.body.description,
      proof: req.body.proof || "",
      sourceType: req.body.sourceType || "found",
      status: "Pending",
      submittedAt: new Date().toLocaleString(),
      createdAt: new Date()
    };

    const result = await db.collection("claims").insertOne(claim);

    res.status(201).json({
      message: "Claim submitted successfully",
      claimId: result.insertedId
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to submit claim",
      error: error.message
    });
  }
}

async function getClaims(req, res) {
  try {
    const db = getDB();

    const claims = await db
      .collection("claims")
      .find()
      .sort({ createdAt: -1 })
      .toArray();

    res.json(claims);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch claims",
      error: error.message
    });
  }
}

async function updateClaimStatus(req, res) {
  try {
    const db = getDB();
    const { id } = req.params;
    const { status, reviewNote } = req.body;

    if (!["Pending", "Approved", "Rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid claim status" });
    }

    const result = await db.collection("claims").updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          status,
          reviewNote: reviewNote || "",
          reviewedAt: new Date()
        }
      }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: "Claim not found" });
    }

    res.json({ message: `Claim ${status.toLowerCase()} successfully` });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update claim",
      error: error.message
    });
  }
}

module.exports = {
  createClaim,
  getClaims,
  updateClaimStatus
};