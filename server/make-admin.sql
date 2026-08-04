-- Run this after registering a normal account through the app,
-- to promote that account to admin so you can access /admin.
--
-- Usage:
--   1. Register a new user at http://localhost:5173/register
--   2. Replace the email below with that account's email
--   3. Run this against your ecommerce_db database

UPDATE users SET role = 'admin' WHERE email = 'you@example.com';
