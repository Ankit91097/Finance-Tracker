const express = require("express");
const router = express.Router();
const { exportCSV, exportPDF } = require("../controller/download.controller");
const authMiddleware = require("../middleware/auth.middleware");

router.get("/csv", authMiddleware, exportCSV);
router.get("/pdf", authMiddleware, exportPDF);

module.exports = router;