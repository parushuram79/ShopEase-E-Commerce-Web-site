const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ecommerce_db',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const tableQueries = [
  `CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('customer', 'admin') DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    image_url VARCHAR(500),
    category_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
  )`,
  `CREATE TABLE IF NOT EXISTS cart_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_user_product (user_id, product_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
    shipping_name VARCHAR(150),
    shipping_address VARCHAR(255),
    shipping_city VARCHAR(100),
    shipping_zip VARCHAR(20),
    shipping_phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT,
    product_name VARCHAR(150) NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
  )`
];

const seedData = async (connection) => {
  const [categoryRows] = await connection.query('SELECT COUNT(*) as count FROM categories');
  if (categoryRows[0].count === 0) {
    await connection.query(
      `INSERT INTO categories (name, description) VALUES
       ('Electronics', 'Gadgets, devices and accessories'),
       ('Fashion', 'Clothing, footwear and accessories'),
       ('Home & Kitchen', 'Appliances and home essentials'),
       ('Books', 'Fiction, non-fiction and academic books')`
    );
    console.log('🌱 Seeded default categories');
  }

  const [productRows] = await connection.query('SELECT COUNT(*) as count FROM products');
  if (productRows[0].count === 0) {
    await connection.query(
      `INSERT INTO products (name, description, price, stock, image_url, category_id) VALUES
       ('Wireless Headphones', 'Over-ear Bluetooth headphones with noise cancellation', 2499.00, 40, 'https://placehold.co/400x400?text=Headphones', 1),
       ('Smart Watch', 'Fitness tracker with heart-rate monitor', 3499.00, 25, 'https://placehold.co/400x400?text=Smart+Watch', 1),
       ('Cotton T-Shirt', 'Breathable everyday cotton t-shirt', 599.00, 100, 'https://placehold.co/400x400?text=T-Shirt', 2),
       ('Running Shoes', 'Lightweight shoes for running and training', 2199.00, 60, 'https://placehold.co/400x400?text=Shoes', 2),
       ('Non-stick Pan Set', '3-piece non-stick cookware set', 1799.00, 30, 'https://placehold.co/400x400?text=Cookware', 3),
       ('Table Lamp', 'Minimalist LED desk lamp', 899.00, 45, 'https://placehold.co/400x400?text=Lamp', 3),
       ('The Pragmatic Programmer', 'Classic software engineering book', 799.00, 50, 'https://placehold.co/400x400?text=Book', 4),
       ('Atomic Habits', 'Bestselling book on building good habits', 499.00, 70, 'https://placehold.co/400x400?text=Book', 4)`
    );
    console.log('🌱 Seeded sample products');
  }
};

const initDB = async () => {
  try {
    const connection = await pool.getConnection();
    for (const query of tableQueries) {
      await connection.query(query);
    }
    console.log('✅ Connected to MySQL and ensured all tables exist');
    await seedData(connection);
    connection.release();
  } catch (err) {
    console.error('❌ Failed to connect to MySQL / create tables:', err.message);
    process.exit(1);
  }
};

module.exports = { pool, initDB };
