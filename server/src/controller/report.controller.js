const Budget = require("../models/budget.model.js");
const Category = require("../models/category.model.js");
const Transaction = require("../models/transaction.model.js");

// Income vs Expense Report
exports.getIncomeExpenseReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const match = {
      user: req.user._id,
    };

    if (startDate || endDate) {
      match.date = {};
      if (startDate) match.date.$gte = new Date(startDate);
      if (endDate) match.date.$lte = new Date(endDate);
    }

    const data = await Transaction.aggregate([
      { $match: match },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
        },
      },
    ]);

    let income = 0;
    let expense = 0;

    data.forEach((item) => {
      if (item._id === "income") income = item.total;
      if (item._id === "expense") expense = item.total;
    });

    res.status(200).json({
      income,
      expense,
      balance: income - expense,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Category-wise Expense Report
exports.getCategoryReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const match = {
      user: req.user._id,
      type: "expense",
    };

    if (startDate || endDate) {
      match.date = {};
      if (startDate) match.date.$gte = new Date(startDate);
      if (endDate) match.date.$lte = new Date(endDate);
    }

    const data = await Transaction.aggregate([
      { $match: match },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" },
        },
      },
      {
        $lookup: {
          from: "categories",
          localField: "_id",
          foreignField: "_id",
          as: "category",
        },
      },
      { $unwind: "$category" },
      {
        $project: {
          name: "$category.name",
          color: "$category.color",
          total: 1,
        },
      },
      { $sort: { total: -1 } },
    ]);

    res.status(200).json({
      categories: data,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Budget Utilization Report
exports.getBudgetReport = async (req, res) => {
  try {
    const budgets = await Budget.find({
      user: req.user._id,
    });

    const result = [];

    for (let budget of budgets) {
      const match = {
        user: req.user._id,
        type: "expense",
        date: {
          $gte: budget.startDate,
          $lte: budget.endDate,
        },
      };

      if (budget.categories.length > 0) {
        match.category = { $in: budget.categories };
      }

      const data = await Transaction.aggregate([
        { $match: match },
        {
          $group: {
            _id: null,
            totalSpent: { $sum: "$amount" },
          },
        },
      ]);

      const spent = data[0]?.totalSpent || 0;
      const percentage = (spent / budget.amount) * 100;

      result.push({
        budgetName: budget.name,
        budgetAmount: budget.amount,
        spent,
        remaining: budget.amount - spent,
        percentage: percentage.toFixed(2),
        status:
          percentage < 70 ? "safe" : percentage < 100 ? "warning" : "exceeded",
      });
    }

    res.status(200).json({
      budgets: result,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Monthly Trend Report (Line Chart Ready)
exports.getMonthlyTrend = async (req, res) => {
  try {
    const data = await Transaction.aggregate([
      {
        $match: {
          user: req.user._id,
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$date" },
            month: { $month: "$date" },
            type: "$type",
          },
          total: { $sum: "$amount" },
        },
      },
      {
        $group: {
          _id: {
            year: "$_id.year",
            month: "$_id.month",
          },
          income: {
            $sum: {
              $cond: [{ $eq: ["$_id.type", "income"] }, "$total", 0],
            },
          },
          expense: {
            $sum: {
              $cond: [{ $eq: ["$_id.type", "expense"] }, "$total", 0],
            },
          },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    res.status(200).json({
      trends: data,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
