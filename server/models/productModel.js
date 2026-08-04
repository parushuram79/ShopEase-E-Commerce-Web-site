const { pool } = require('../config/db');

// Supports optional category filter and text search
const getAllProducts = async ({ category, search } = {}) => {
  let query = `
    SELECT p.*, c.name AS category_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE 1 = 1
  `;
  const params = [];

  if (category) {
    query += ' AND p.category_id = ?';
    params.push(category);
  }

  if (search) {
    query += ' AND (p.name LIKE ? OR p.description LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  query += ' ORDER BY p.created_at DESC';

  const [rows] = await pool.query(query, params);
  return rows;
};

const getProductById = async (id) => {
  const [rows] = await pool.query(
    `SELECT p.*, c.name AS category_name
     FROM products p
     LEFT JOIN categories c ON p.category_id = c.id
     WHERE p.id = ?`,
    [id]
  );
  return rows[0];
};

const createProduct = async ({ name, description, price, stock, image_url, category_id }) => {
  const [result] = await pool.query(
    'INSERT INTO products (name, description, price, stock, image_url, category_id) VALUES (?, ?, ?, ?, ?, ?)',
    [name, description, price, stock, image_url || null, category_id || null]
  );
  return getProductById(result.insertId);
};

const updateProduct = async (id, { name, description, price, stock, image_url, category_id }) => {
  await pool.query(
    'UPDATE products SET name = ?, description = ?, price = ?, stock = ?, image_url = ?, category_id = ? WHERE id = ?',
    [name, description, price, stock, image_url || null, category_id || null, id]
  );
  return getProductById(id);
};

const deleteProduct = async (id) => {
  const [result] = await pool.query('DELETE FROM products WHERE id = ?', [id]);
  return result.affectedRows > 0;
};

const decrementStock = async (id, quantity, connection = pool) => {
  await connection.query('UPDATE products SET stock = stock - ? WHERE id = ?', [quantity, id]);
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  decrementStock
};
