const cartModel = require('../models/cartModel');
const productModel = require('../models/productModel');

// GET /api/cart
const getCart = async (req, res) => {
  try {
    const cart = await cartModel.getCartByUser(req.user.id);
    res.status(200).json({ success: true, data: cart });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error fetching cart' });
  }
};

// POST /api/cart  { productId, quantity }
const addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const qty = Number(quantity) || 1;

    if (!productId) {
      return res.status(400).json({ success: false, message: 'productId is required' });
    }

    const product = await productModel.getProductById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    if (product.stock < qty) {
      return res.status(400).json({ success: false, message: 'Not enough stock available' });
    }

    const cart = await cartModel.addOrUpdateCartItem(req.user.id, productId, qty);
    res.status(200).json({ success: true, data: cart });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error adding to cart' });
  }
};

// PUT /api/cart/:cartItemId  { quantity }
const updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    if (!quantity || quantity < 1) {
      return res.status(400).json({ success: false, message: 'Quantity must be at least 1' });
    }
    const cart = await cartModel.setCartItemQuantity(req.user.id, req.params.cartItemId, quantity);
    res.status(200).json({ success: true, data: cart });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error updating cart item' });
  }
};

// DELETE /api/cart/:cartItemId
const removeFromCart = async (req, res) => {
  try {
    const cart = await cartModel.removeCartItem(req.user.id, req.params.cartItemId);
    res.status(200).json({ success: true, data: cart });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error removing cart item' });
  }
};

module.exports = { getCart, addToCart, updateCartItem, removeFromCart };
