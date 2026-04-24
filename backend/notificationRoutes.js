const express = require("express");
const router = express.Router();

const {
  createNotification,
  getNotifications,
  getNotificationsByEmail,
  markNotificationRead,
  deleteNotification
} = require("./notificationController");

//  Create notification
router.post("/", createNotification);

//  Get ALL notifications (NEW - for testing/debugging)
router.get("/", getNotifications);

//  Get notifications by user email
router.get("/:email", getNotificationsByEmail);

//  Mark notification as read
router.patch("/:id/read", markNotificationRead);

//  Delete notification
router.delete("/:id", deleteNotification);

module.exports = router;