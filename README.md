# ShopEase — Full Stack E-Commerce Web Application

Capstone project for the Full Stack Development Internship (Week 4). A complete e-commerce platform with authentication, product catalog, categories, shopping cart, checkout, order management, and an admin dashboard.

## Tech Stack

- **Frontend:** React 18 (Vite), React Router, Axios, plain CSS
- **Backend:** Node.js, Express.js, JWT authentication, bcrypt password hashing
- **Database:** MySQL (via `mysql2`)

## Features

### Customer
- Register / login with JWT-based authentication
- Browse products with search and category filtering
- Product detail pages with stock-aware quantity selection
- Persistent shopping cart (stored server-side per user)
- Checkout with shipping details, transactional order creation
- Order history with expandable line-item details and live status

### Admin
- Protected `/admin` dashboard (role-based access control)
- Full CRUD on **products** (name, price, stock, category, image, description)
- Full CRUD on **categories**
- View all customer orders and update order status (pending → processing → shipped → delivered / cancelled)

### Backend engineering details
- Passwords hashed with bcrypt; JWTs issued on login/register
- `protect` / `adminOnly` middleware guarding private and admin-only routes
- Checkout runs as a single MySQL **transaction**: creates the order, inserts order items, decrements product stock, and clears the cart — all-or-nothing, with rollback on failure (e.g. insufficient stock)
- Auto-creates all tables and seeds sample categories/products on first run

## Project Structure

```
ecommerce-app/
├── client/                       # React frontend (Vite)
│   ├── src/
│   │   ├── api/                  # axios instance + endpoint wrappers
│   │   ├── components/           # Navbar, ProductCard, route guards
│   │   ├── context/               # AuthContext, CartContext
│   │   ├── pages/                 # Home, ProductDetail, Cart, Checkout, MyOrders, Login, Register
│   │   └── pages/admin/           # AdminDashboard, AdminProducts, AdminCategories, AdminOrders
│   ├── package.json
│   └── .env.example
├── server/                       # Express backend
│   ├── config/db.js               # MySQL pool, schema init, seed data
│   ├── controllers/               # auth, product, category, cart, order logic
│   ├── models/                    # raw SQL queries per resource
│   ├── routes/                    # REST endpoints
│   ├── middleware/authMiddleware.js
│   ├── utils/generateToken.js
│   ├── make-admin.sql             # helper to promote a user to admin
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── README.md
```

## Setup Instructions

### 1. Database

```sql
CREATE DATABASE ecommerce_db;
```

Tables and sample categories/products are created automatically the first time the server starts.

### 2. Backend

```bash
cd server
npm install
cp .env.example .env
# Edit .env with your MySQL credentials and a JWT_SECRET
npm start
```

Runs at `http://localhost:5000`.

### 3. Frontend

In a new terminal:

```bash
cd client
npm install
cp .env.example .env
npm start
```

Runs at `http://localhost:5173`.

### 4. Create an admin account

1. Register a normal account at `http://localhost:5173/register`.
2. Run `server/make-admin.sql` against your database (edit the email in the file first), or manually:
   ```sql
   UPDATE users SET role = 'admin' WHERE email = 'your_email@example.com';
   ```
3. Log out and log back in — the **Admin** link will now appear in the navbar.

## API Endpoints

| Method | Endpoint                      | Auth        | Description                     |
|--------|--------------------------------|-------------|----------------------------------|
| POST   | `/api/auth/register`           | Public      | Create account                   |
| POST   | `/api/auth/login`              | Public      | Login, returns JWT                |
| GET    | `/api/auth/profile`            | User        | Current user profile              |
| GET    | `/api/products`                | Public      | List products (`?category=&search=`) |
| GET    | `/api/products/:id`            | Public      | Product detail                    |
| POST   | `/api/products`                | Admin       | Create product                    |
| PUT    | `/api/products/:id`            | Admin       | Update product                    |
| DELETE | `/api/products/:id`            | Admin       | Delete product                    |
| GET    | `/api/categories`              | Public      | List categories                   |
| POST   | `/api/categories`              | Admin       | Create category                   |
| PUT    | `/api/categories/:id`          | Admin       | Update category                   |
| DELETE | `/api/categories/:id`          | Admin       | Delete category                   |
| GET    | `/api/cart`                    | User        | Get current user's cart           |
| POST   | `/api/cart`                    | User        | Add item to cart                  |
| PUT    | `/api/cart/:cartItemId`        | User        | Update item quantity              |
| DELETE | `/api/cart/:cartItemId`        | User        | Remove item from cart             |
| POST   | `/api/orders/checkout`         | User        | Place order from cart (transaction) |
| GET    | `/api/orders/my-orders`        | User        | Current user's order history      |
| GET    | `/api/orders/:id`               | User/Admin  | Order detail (owner or admin)     |
| GET    | `/api/orders`                   | Admin       | All orders                        |
| PUT    | `/api/orders/:id/status`        | Admin       | Update order status               |
| GET    | `/api/health`                   | Public      | Health check                      |

## Notes

- CORS is restricted to `CLIENT_ORIGIN` in `server/.env` (defaults to `http://localhost:5173`).
- JWT is sent as `Authorization: Bearer <token>` and attached automatically by the frontend's axios interceptor.
- `client/.env` and `server/.env` are gitignored — only `.env.example` files are committed.
- Sample product images use `placehold.co` placeholders; swap `image_url` values for real product photos in production.
