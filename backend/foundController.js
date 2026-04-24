const { ObjectId } = require("mongodb");
const { getDB } = require("./db");

// CREATE
async function createFoundItem(req, res) {
  try {
    const db = getDB();

    const foundItem = {
      userName: req.body.userName,
      userEmail: req.body.userEmail,
      itemName: req.body.itemName,
      color: req.body.color,
      place: req.body.place,
      dateFound: req.body.dateFound,
      description: req.body.description,
      image: req.body.image || "",

      // NEW FIELDS
      contactMethod: req.body.contactMethod || "phone",
      phone: req.body.phone || "",

      status: "Found",
      reportStatus: "Pending",
      submittedAt: req.body.submittedAt || new Date().toLocaleString(),
      createdAt: new Date()
    };

    const result = await db.collection("foundItems").insertOne(foundItem);

    res.status(201).json({
      message: "Found item submitted successfully",
      itemId: result.insertedId
    });
  } catch (error) {
    console.error("createFoundItem error:", error);
    res.status(500).json({
      message: "Failed to save found item",
      error: error.message
    });
  }
}

// GET
async function getFoundItems(req, res) {
  try {
    const db = getDB();
    const items = await db
      .collection("foundItems")
      .find()
      .sort({ createdAt: -1 })
      .toArray();

    res.status(200).json(items);
  } catch (error) {
    console.error("getFoundItems error:", error);
    res.status(500).json({
      message: "Failed to fetch found items",
      error: error.message
    });
  }
}

// UPDATE STATUS + AUTO NOTIFICATION
async function updateFoundItemStatus(req, res) {
  try {
    const db = getDB();
    const { id } = req.params;
    const { reportStatus } = req.body;

    if (!["Accepted", "Rejected", "Pending"].includes(reportStatus)) {
      return res.status(400).json({
        message: "Invalid status value"
      });
    }

    const existingItem = await db.collection("foundItems").findOne({
      _id: new ObjectId(id)
    });

    if (!existingItem) {
      return res.status(404).json({
        message: "Found item not found"
      });
    }

    const reviewedAt = new Date().toLocaleString();

    await db.collection("foundItems").updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          reportStatus,
          reviewedAt
        }
      }
    );

    let title = "";
    let message = "";
    let type = "";

    if (reportStatus === "Accepted") {
      title = "Found Report Approved";
      message = `Your found item report for "${existingItem.itemName}" has been approved by admin.`;
      type = "report_approved";
    } else if (reportStatus === "Rejected") {
      title = "Found Report Rejected";
      message = `Your found item report for "${existingItem.itemName}" has been rejected by admin.`;
      type = "report_rejected";
    }

    if (type) {
      await db.collection("notifications").insertOne({
        userEmail: existingItem.userEmail,
        title,
        message,
        type,
        isRead: false,
        createdAt: new Date().toLocaleString(),
        createdAtRaw: new Date()
      });
    }

    res.status(200).json({
      message: `Found report ${reportStatus.toLowerCase()} successfully`,
      item: {
        ...existingItem,
        reportStatus,
        reviewedAt
      }
    });
  } catch (error) {
    console.error("updateFoundItemStatus error:", error);
    res.status(500).json({
      message: "Failed to update found item status",
      error: error.message
    });
  }
}

// DELETE
async function deleteFoundItem(req, res) {
  try {
    const db = getDB();
    const { id } = req.params;

    const result = await db.collection("foundItems").deleteOne({
      _id: new ObjectId(id)
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        message: "Found item not found"
      });
    }

    res.status(200).json({
      message: "Found report deleted successfully"
    });
  } catch (error) {
    console.error("deleteFoundItem error:", error);
    res.status(500).json({
      message: "Failed to delete item",
      error: error.message
    });
  }
}

module.exports = {
  createFoundItem,
  getFoundItems,
  updateFoundItemStatus,
  deleteFoundItem
};