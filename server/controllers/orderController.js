const orderModel = require('../models/orderModel');
const cartModel = require('../models/cartModel');

// POST /api/orders/checkout  { name, address, city, zip, phone }
const checkout = async (req, res) => {
  try {
    const { name, address, city, zip, phone } = req.body;
    if (!name || !address || !city || !zip || !phone) {
      return res.status(400).json({ success: false, message: 'All shipping fields are required' });
    }

    const cartItems = await cartModel.getCartByUser(req.user.id);
    if (!cartItems.length) {
      return res.status(400).json({ success: false, message: 'Your cart is empty' });
    }

    const order = await orderModel.createOrderFromCart(req.user.id, cartItems, {
      name,
      address,
      city,
      zip,
      phone
    });

    res.status(201).json({ success: true, data: order });
  } catch (err) {
    console.error(err);
    res.status(400).json({ success: false, message: err.message || 'Checkout failed' });
  }
};

// GET /api/orders/my-orders
const getMyOrders = async (req, res) => {
  try {
    const orders = await orderModel.getOrdersByUser(req.user.id);
    res.status(200).json({ success: true, data: orders });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error fetching orders' });
  }
};

// GET /api/orders/:id
const getOrder = async (req, res) => {
  try {
    const order = await orderModel.getOrderById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    if (order.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order' });
    }
    res.status(200).json({ success: true, data: order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error fetching order' });
  }
};

// GET /api/orders (admin) - all orders
const getAllOrders = async (req, res) => {
  try {
    const orders = await orderModel.getAllOrders();
    res.status(200).json({ success: true, data: orders });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error fetching orders' });
  }
};

// PUT /api/orders/:id/status (admin) - { status }
const changeOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }
    const order = await orderModel.updateOrderStatus(req.params.id, status);
    res.status(200).json({ success: true, data: order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error updating order status' });
  }
};

module.exports = { checkout, getMyOrders, getOrder, getAllOrders, changeOrderStatus };
