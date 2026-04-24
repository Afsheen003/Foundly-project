const { ObjectId } = require("mongodb");
const { getDB } = require("./db");

async function createLostItem(req, res) {
  try {
    const db = getDB();

    const lostItem = {
      userName: req.body.userName,
      userEmail: req.body.userEmail,
      itemName: req.body.itemName,
      color: req.body.color,
      place: req.body.place,
      dateLost: req.body.dateLost,
      description: req.body.description,
      image: req.body.image || "",
      status: req.body.status || "Lost",
      reportStatus: req.body.reportStatus || "Pending",
      submittedAt: req.body.submittedAt || new Date().toLocaleString(),
      createdAt: new Date()
    };

    const result = await db.collection("lostItems").insertOne(lostItem);

    res.status(201).json({
      message: "Lost item submitted successfully",
      itemId: result.insertedId
    });
  } catch (error) {
    console.error("createLostItem error:", error);
    res.status(500).json({
      message: "Failed to save lost item",
      error: error.message
    });
  }
}

async function getLostItems(req, res) {
  try {
    const db = getDB();
    const items = await db.collection("lostItems").find().sort({ createdAt: -1 }).toArray();
    res.status(200).json(items);
  } catch (error) {
    console.error("getLostItems error:", error);
    res.status(500).json({
      message: "Failed to fetch lost items",
      error: error.message
    });
  }
}

async function updateLostItemStatus(req, res) {
  try {
    const db = getDB();
    const { id } = req.params;
    const { reportStatus } = req.body;

    if (!["Accepted", "Rejected", "Pending"].includes(reportStatus)) {
      return res.status(400).json({
        message: "Invalid status value"
      });
    }

    const existingItem = await db.collection("lostItems").findOne({
      _id: new ObjectId(id)
    });

    if (!existingItem) {
      return res.status(404).json({
        message: "Lost item not found"
      });
    }

    const reviewedAt = new Date().toLocaleString();

    await db.collection("lostItems").updateOne(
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
      title = "Lost Report Approved";
      message = `Your lost item report for "${existingItem.itemName}" has been approved by admin.`;
      type = "report_approved";
    } else if (reportStatus === "Rejected") {
      title = "Lost Report Rejected";
      message = `Your lost item report for "${existingItem.itemName}" has been rejected by admin.`;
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
      message: `Lost report ${reportStatus.toLowerCase()} successfully`,
      item: {
        ...existingItem,
        reportStatus,
        reviewedAt
      }
    });
  } catch (error) {
    console.error("updateLostItemStatus error:", error);
    res.status(500).json({
      message: "Failed to update lost item status",
      error: error.message
    });
  }
}

async function deleteLostItem(req, res) {
  try {
    const db = getDB();
    const { id } = req.params;

    const result = await db.collection("lostItems").deleteOne({
      _id: new ObjectId(id)
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        message: "Lost item not found"
      });
    }

    res.status(200).json({
      message: "Lost report deleted successfully"
    });
  } catch (error) {
    console.error("deleteLostItem error:", error);
    res.status(500).json({
      message: "Failed to delete lost item",
      error: error.message
    });
  }
}

module.exports = {
  createLostItem,
  getLostItems,
  updateLostItemStatus,
  deleteLostItem
};