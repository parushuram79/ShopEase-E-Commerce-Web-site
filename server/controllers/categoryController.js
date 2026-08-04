const categoryModel = require('../models/categoryModel');

const getCategories = async (req, res) => {
  try {
    const categories = await categoryModel.getAllCategories();
    res.status(200).json({ success: true, data: categories });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error fetching categories' });
  }
};

const addCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || name.trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }
    const category = await categoryModel.createCategory({ name, description });
    res.status(201).json({ success: true, data: category });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Category already exists' });
    }
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error creating category' });
  }
};

const editCategory = async (req, res) => {
  try {
    const existing = await categoryModel.getCategoryById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    const { name, description } = req.body;
    if (!name || name.trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }
    const updated = await categoryModel.updateCategory(req.params.id, { name, description });
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error updating category' });
  }
};

const removeCategory = async (req, res) => {
  try {
    const deleted = await categoryModel.deleteCategory(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }
    res.status(200).json({ success: true, message: 'Category deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error deleting category' });
  }
};

module.exports = { getCategories, addCategory, editCategory, removeCategory };
