const express = require("express");
const router = express.Router();
const {
  createReminder,
  getReminders,
  deleteReminder,
} = require("../controller/reminder.controller");
const authMiddleware = require("../middleware/auth.middleware");

router.post("/", authMiddleware, createReminder);

router.get("/", authMiddleware, getReminders);

router.delete("/:id", authMiddleware, deleteReminder);

module.exports = router;
