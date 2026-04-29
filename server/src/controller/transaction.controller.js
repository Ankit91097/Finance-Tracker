const Transaction = require("../models/transaction.model.js");
const Category = require("../models/category.model.js");

// Create Transaction
exports.createTransaction = async (req, res) => {
  try {
    const { category, type, amount, date } = req.body;

    if (!category || !type || !amount || !date) {
      return res.status(400).json({
        message: "All required fields must be provided",
      });
    }

    const categoryName = category.trim().toLowerCase();

    const categoryExists = await Category.findOne({
      name: categoryName,
      user: req.user.id,
    });

    if (!categoryExists) {
      return res.status(400).json({
        message: "Invalid category",
      });
    }

    const transaction = await Transaction.create({
      user: req.user.id,
      category: categoryExists._id,
      type,
      amount,
      date,
    });

    res.status(201).json({
      message: "Transaction created",
      transaction,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Transactions (Advanced)
exports.getAllTransactions = async (req, res) => {
  const skip = parseInt(req.query.skip) || 0;
  const limit = parseInt(req.query.limit) || 10;
  try {
    const {
      type,
      category,
      startDate,
      endDate,
      sortBy = "date",
      order = "desc",
    } = req.query;

    const filter = {
      user: req.user.id,
    };

    if (type) filter.type = type;
    if (category) filter.category = category;

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const transactions = await Transaction.find(filter)
      .populate("category", "name type")
      .sort({ [sortBy]: order === "desc" ? -1 : 1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Transaction.countDocuments(filter);

    res.status(200).json({
      message: "Transactions fetched",
      total,
      pages: Math.ceil(total / limit),
      transactions,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    const transaction = await Transaction.findOne({
      _id: id,
      user: req.user.id,
    });

    if (!transaction) {
      return res.status(404).json({
        message: "Transaction not found",
      });
    }

    const { category, type, amount, date } = req.body;

    const categoryName = category.trim().toLowerCase();

    const categoryExists = await Category.findOne({
      name: categoryName,
      user: req.user.id,
    });

    if (!categoryExists) {
      return res.status(400).json({
        message: "Invalid category",
      });
    }

    if (category) transaction.category = categoryExists._id;
    if (type) transaction.type = type;
    if (amount) transaction.amount = amount;
    if (date) transaction.date = date;

    await transaction.save();

    res.status(200).json({
      message: "Transaction updated",
      transaction,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    const transaction = await Transaction.findOneAndDelete({
      _id: id,
      user: req.user.id,
    });

    if (!transaction) {
      return res.status(404).json({
        message: "Transaction not found",
      });
    }

    res.status(200).json({
      message: "Transaction deleted",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
