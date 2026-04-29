const Notification = require("../models/notification.model.js");

// Get Notifications
exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      user: req.user._id,
    })
      .sort({ createdAt: -1 })
      .limit(20);

    res.status(200).json({
      notifications,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mark as Read
exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    await Notification.findOneAndUpdate(
      { _id: id, user: req.user._id },
      { isRead: true }
    );

    res.status(200).json({
      message: "Marked as read",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};