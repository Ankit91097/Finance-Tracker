const Category = require("../models/category.model");

exports.createCategory = async (req, res) => {
  try {
    const { name, type } = req.body;

    if (!name || !type) {
      return res.status(400).json({
        message: "Name and type are required",
      });
    }

    const existingCategory = await Category.findOne({
      name: name.trim().toLowerCase(),
      user: req.user.id,
    });

    if (existingCategory) {
      return res.status(400).json({
        message: "Category already exists",
      });
    }

    const category = await Category.create({
      name: name.trim().toLowerCase(),
      type,
      user: req.user.id,
    });

    res.status(201).json({
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Categories
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find({
      user: req.user.id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Categories fetched",
      categories,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Category
exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, type } = req.body;

    const category = await Category.findOne({
      _id: id,
      user: req.user.id,
    });

    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    if (name) category.name = name;
    if (type) category.type = type;

    await category.save();

    res.status(200).json({
      message: "Category updated successfully",
      category,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete Category
exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findOne({
      _id: id,
      user: req.user.id,
    });

    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    await Category.deleteOne({ _id: id, user: req.user.id });

    res.status(200).json({
      message: "Category deleted",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
