const express = require("express");
const {
  getIncomeExpenseReport,
  getCategoryReport,
  getBudgetReport,
  getMonthlyTrend,
} = require("../controller/report.controller.js");
const authMiddleware = require("../middleware/auth.middleware");
const router = express.Router();

router.get("/summary", authMiddleware, getIncomeExpenseReport);
router.get("/categories", authMiddleware, getCategoryReport);
router.get("/budgets", authMiddleware, getBudgetReport);
router.get("/trends", authMiddleware, getMonthlyTrend);

module.exports = router;
