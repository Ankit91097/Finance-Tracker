const Budget = require("../models/budget.model.js");
const Category = require("../models/category.model.js");
const Transaction = require("../models/transaction.model.js");

exports.createBudget = async (req, res) => {
  try {
    const { name, amount, categories, startDate, endDate } = req.body;

    if (!name || !amount || !startDate || !endDate) {
      return res.status(400).json({
        message: "All required fields must be provided",
      });
    }

    // validate categories belong to user
    let categoryIds = [];
    if (categories && categories.length > 0) {
      const mongoose = require("mongoose");
      const areObjectIds = categories.every((c) =>
        mongoose.Types.ObjectId.isValid(c)
      );

      const query = areObjectIds
        ? { _id: { $in: categories }, user: req.user._id }
        : { name: { $in: categories }, user: req.user._id };

      const validCategories = await Category.find(query);

      if (validCategories.length !== categories.length) {
        return res.status(400).json({
          message: "Invalid categories provided",
        });
      }

      categoryIds = validCategories.map((c) => c._id);
    }

    const budget = await Budget.create({
      name,
      amount,
      categories: categoryIds,
      user: req.user._id,
      startDate,
      endDate,
    });

    res.status(201).json({
      message: "Budget created successfully",
      budget,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Budgets + Tracking Data
exports.getBudgets = async (req, res) => {
  try {
    const budgets = await Budget.find({
      user: req.user._id,
    }).populate("categories", "name");

    const result = [];

    for (let budget of budgets) {
      // calculate spending for this budget
      const filter = {
        user: req.user._id,
        type: "expense",
        date: {
          $gte: budget.startDate,
          $lte: budget.endDate,
        },
      };

      if (budget.categories.length > 0) {
        filter.category = { $in: budget.categories };
      }

      const transactions = await Transaction.find(filter);

      const spent = transactions.reduce(
        (acc, curr) => acc + curr.amount,
        0
      );

      const percentage = (spent / budget.amount) * 100;

      result.push({
        ...budget.toObject(),
        spent,
        remaining: budget.amount - spent,
        percentage: percentage.toFixed(2),
        status:
          percentage < 70
            ? "safe"
            : percentage < 100
            ? "warning"
            : "exceeded",
      });
    }

    res.status(200).json({
      message: "Budgets fetched",
      budgets: result,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Budget
exports.updateBudget = async (req, res) => {
  try {
    const { id } = req.params;

    const budget = await Budget.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!budget) {
      return res.status(404).json({
        message: "Budget not found",
      });
    }

    const { name, amount, categories, startDate, endDate } = req.body;

    if (name) budget.name = name;
    if (amount) budget.amount = amount;
    
    // Handle categories - convert names to ObjectIds if needed
    if (categories && categories.length > 0) {
      const mongoose = require("mongoose");
      const areObjectIds = categories.every((c) =>
        mongoose.Types.ObjectId.isValid(c)
      );

      const query = areObjectIds
        ? { _id: { $in: categories }, user: req.user._id }
        : { name: { $in: categories }, user: req.user._id };

      const validCategories = await Category.find(query);

      if (validCategories.length !== categories.length) {
        return res.status(400).json({
          message: "Invalid categories provided",
        });
      }

      budget.categories = validCategories.map((c) => c._id);
    }
    
    if (startDate) budget.startDate = startDate;
    if (endDate) budget.endDate = endDate;

    await budget.save();

    res.status(200).json({
      message: "Budget updated successfully",
      budget,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteBudget = async (req, res) => {
  try {
    const { id } = req.params;

    const budget = await Budget.findOneAndDelete(
      {
        _id: id,
        user: req.user.id,
      },
      { new: true }
    );

    if (!budget) {
      return res.status(404).json({
        message: "Budget not found",
      });
    }

    res.status(200).json({
      message: "Budget deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
