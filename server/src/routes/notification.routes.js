const express = require("express");
const {
  getNotifications,
  markAsRead,
} = require("../controller/notification.controller");
const authMiddleware = require("../middleware/auth.middleware");
const router = express.Router();

router.get("/", authMiddleware, getNotifications);
router.put("/:id/read", authMiddleware, markAsRead);

module.exports = router;
