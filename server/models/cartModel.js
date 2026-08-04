const { pool } = require('../config/db');

const getCartByUser = async (userId) => {
  const [rows] = await pool.query(
    `SELECT ci.id AS cart_item_id, ci.quantity, p.id AS product_id, p.name, p.price, p.image_url, p.stock
     FROM cart_items ci
     JOIN products p ON ci.product_id = p.id
     WHERE ci.user_id = ?
     ORDER BY ci.created_at DESC`,
    [userId]
  );
  return rows;
};

const addOrUpdateCartItem = async (userId, productId, quantity) => {
  await pool.query(
    `INSERT INTO cart_items (user_id, product_id, quantity)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
    [userId, productId, quantity]
  );
  return getCartByUser(userId);
};

const setCartItemQuantity = async (userId, cartItemId, quantity) => {
  await pool.query('UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?', [quantity, cartItemId, userId]);
  return getCartByUser(userId);
};

const removeCartItem = async (userId, cartItemId) => {
  await pool.query('DELETE FROM cart_items WHERE id = ? AND user_id = ?', [cartItemId, userId]);
  return getCartByUser(userId);
};

const clearCart = async (userId, connection = pool) => {
  await connection.query('DELETE FROM cart_items WHERE user_id = ?', [userId]);
};

module.exports = { getCartByUser, addOrUpdateCartItem, setCartItemQuantity, removeCartItem, clearCart };
