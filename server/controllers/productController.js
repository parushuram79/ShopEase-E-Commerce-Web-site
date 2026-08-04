const productModel = require('../models/productModel');

const validateProduct = ({ name, price, stock }) => {
  const errors = [];
  if (!name || name.trim().length < 2) errors.push('Product name must be at least 2 characters');
  if (price === undefined || isNaN(price) || price <= 0) errors.push('Price must be a positive number');
  if (stock === undefined || isNaN(stock) || stock < 0) errors.push('Stock must be zero or a positive number');
  return errors;
};

// GET /api/products?category=&search=
const getProducts = async (req, res) => {
  try {
    const { category, search } = req.query;
    const products = await productModel.getAllProducts({ category, search });
    res.status(200).json({ success: true, data: products });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error fetching products' });
  }
};

// GET /api/products/:id
const getProduct = async (req, res) => {
  try {
    const product = await productModel.getProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.status(200).json({ success: true, data: product });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error fetching product' });
  }
};

// POST /api/products (admin)
const addProduct = async (req, res) => {
  try {
    const errors = validateProduct(req.body);
    if (errors.length) {
      return res.status(400).json({ success: false, message: errors.join(', ') });
    }
    const product = await productModel.createProduct(req.body);
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error creating product' });
  }
};

// PUT /api/products/:id (admin)
const editProduct = async (req, res) => {
  try {
    const existing = await productModel.getProductById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    const errors = validateProduct(req.body);
    if (errors.length) {
      return res.status(400).json({ success: false, message: errors.join(', ') });
    }
    const updated = await productModel.updateProduct(req.params.id, req.body);
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error updating product' });
  }
};

// DELETE /api/products/:id (admin)
const removeProduct = async (req, res) => {
  try {
    const deleted = await productModel.deleteProduct(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.status(200).json({ success: true, message: 'Product deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error deleting product' });
  }
};

module.exports = { getProducts, getProduct, addProduct, editProduct, removeProduct };
