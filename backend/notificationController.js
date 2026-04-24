const { ObjectId } = require("mongodb");
const { getDB } = require("./db");

// CREATE NOTIFICATION
async function createNotification(req, res) {
  try {
    const db = getDB();

    const notification = {
      userEmail: req.body.userEmail,
      title: req.body.title,
      message: req.body.message,
      type: req.body.type || "manual",
      isRead: false,
      createdAt: new Date().toLocaleString(),
      createdAtRaw: new Date()
    };

    const result = await db.collection("notifications").insertOne(notification);

    res.status(201).json({
      message: "Notification created successfully",
      notificationId: result.insertedId
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create notification",
      error: error.message
    });
  }
}

//  NEW: GET ALL NOTIFICATIONS (FOR TESTING / ADMIN)
async function getNotifications(req, res) {
  try {
    const db = getDB();

    const notifications = await db
      .collection("notifications")
      .find({})
      .sort({ createdAtRaw: -1 })
      .toArray();

    res.status(200).json(notifications);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch all notifications",
      error: error.message
    });
  }
}

//  GET NOTIFICATIONS BY EMAIL
async function getNotificationsByEmail(req, res) {
  try {
    const db = getDB();
    const { email } = req.params;

    const notifications = await db
      .collection("notifications")
      .find({ userEmail: email })
      .sort({ createdAtRaw: -1 })
      .toArray();

    res.status(200).json(notifications);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch notifications",
      error: error.message
    });
  }
}

//  MARK NOTIFICATION AS READ
async function markNotificationRead(req, res) {
  try {
    const db = getDB();
    const { id } = req.params;

    const result = await db.collection("notifications").updateOne(
      { _id: new ObjectId(id) },
      { $set: { isRead: true } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        message: "Notification not found"
      });
    }

    res.status(200).json({
      message: "Notification marked as read"
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update notification",
      error: error.message
    });
  }
}

//  DELETE NOTIFICATION
async function deleteNotification(req, res) {
  try {
    const db = getDB();
    const { id } = req.params;

    const result = await db.collection("notifications").deleteOne({
      _id: new ObjectId(id)
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        message: "Notification not found"
      });
    }

    res.status(200).json({
      message: "Notification deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete notification",
      error: error.message
    });
  }
}

module.exports = {
  createNotification,
  getNotifications, //  NEW
  getNotificationsByEmail,
  markNotificationRead,
  deleteNotification
};