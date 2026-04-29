const express = require("express");
const {
  registerUser,
  loginUser,
  logoutUser,
  resetPassword,
  getCurrentUser,
  updateProfile,
} = require("../controller/auth.controller.js");
const authMiddleware = require("../middleware/auth.middleware.js");
const router = express.Router();
const multer = require("multer");
const upload = multer({ storage: multer.memoryStorage() });

router.post("/register", upload.single("profilePicture"), registerUser);

router.post("/login", loginUser);

router.post("/logout", logoutUser);

router.post("/reset-password", authMiddleware, resetPassword);

router.get("/current-user", authMiddleware, getCurrentUser);

router.put(
  "/update-profile",
  authMiddleware,
  upload.single("profilePicture"),
  updateProfile,
);

module.exports = router;
