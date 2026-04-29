const Reminder = require("../models/reminder.model");
const Category = require("../models/category.model");

// Create Reminder
exports.createReminder = async (req, res) => {
  try {
    const { title, category, dueDate, frequency } = req.body;

    if (!title || !dueDate) {
      return res.status(400).json({
        message: "Title and due date required",
      });
    }

    let categoryId = null;
    if (category) {
      const mongoose = require("mongoose");
      const query = mongoose.Types.ObjectId.isValid(category)
        ? { _id: category, user: req.user._id }
        : { name: category, user: req.user._id };

      const foundCategory = await Category.findOne(query);

      if (!foundCategory) {
        return res.status(404).json({
          message: "Category not found",
        });
      }

      categoryId = foundCategory._id;
    }

    const reminder = await Reminder.create({
      title,
      category: categoryId,
      dueDate,
      frequency,
      user: req.user._id,
    });

    res.status(201).json({
      message: "Reminder created",
      reminder,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get User Reminders
exports.getReminders = async (req, res) => {
  try {
    const reminders = await Reminder.find({
      user: req.user._id,
    }).sort({ dueDate: 1 });

    res.status(200).json({
      reminders,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Reminder
exports.deleteReminder = async (req, res) => {
  try {
    const { id } = req.params;

    await Reminder.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    res.status(200).json({
      message: "Reminder deleted",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};