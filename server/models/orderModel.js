const { pool } = require('../config/db');

// Creates an order + order_items in a single DB transaction, decrements stock, clears cart
const createOrderFromCart = async (userId, cartItems, shippingInfo) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const totalAmount = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const [orderResult] = await connection.query(
      `INSERT INTO orders (user_id, total_amount, status, shipping_name, shipping_address, shipping_city, shipping_zip, shipping_phone)
       VALUES (?, ?, 'pending', ?, ?, ?, ?, ?)`,
      [
        userId,
        totalAmount,
        shippingInfo.name,
        shippingInfo.address,
        shippingInfo.city,
        shippingInfo.zip,
        shippingInfo.phone
      ]
    );
    const orderId = orderResult.insertId;

    for (const item of cartItems) {
      if (item.stock < item.quantity) {
        throw new Error(`Insufficient stock for "${item.name}"`);
      }
      await connection.query(
        'INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES (?, ?, ?, ?, ?)',
        [orderId, item.product_id, item.name, item.quantity, item.price]
      );
      await connection.query('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.product_id]);
    }

    await connection.query('DELETE FROM cart_items WHERE user_id = ?', [userId]);

    await connection.commit();
    return getOrderById(orderId);
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
};

const getOrdersByUser = async (userId) => {
  const [orders] = await pool.query('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [userId]);
  return orders;
};

const getAllOrders = async () => {
  const [orders] = await pool.query(
    `SELECT o.*, u.name AS customer_name, u.email AS customer_email
     FROM orders o
     JOIN users u ON o.user_id = u.id
     ORDER BY o.created_at DESC`
  );
  return orders;
};

const getOrderById = async (orderId) => {
  const [orderRows] = await pool.query('SELECT * FROM orders WHERE id = ?', [orderId]);
  const order = orderRows[0];
  if (!order) return null;

  const [items] = await pool.query('SELECT * FROM order_items WHERE order_id = ?', [orderId]);
  order.items = items;
  return order;
};

const updateOrderStatus = async (orderId, status) => {
  await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, orderId]);
  return getOrderById(orderId);
};

module.exports = {
  createOrderFromCart,
  getOrdersByUser,
  getAllOrders,
  getOrderById,
  updateOrderStatus
};
