import { NavLink, Outlet } from 'react-router-dom';

function AdminDashboard() {
  return (
    <div className="page-container">
      <h1>Admin Dashboard</h1>

      <div className="admin-tabs">
        <NavLink to="/admin/products" className={({ isActive }) => (isActive ? 'active' : '')}>Products</NavLink>
        <NavLink to="/admin/categories" className={({ isActive }) => (isActive ? 'active' : '')}>Categories</NavLink>
        <NavLink to="/admin/orders" className={({ isActive }) => (isActive ? 'active' : '')}>Orders</NavLink>
      </div>

      <div className="admin-content">
        <Outlet />
      </div>
    </div>
  );
}

export default AdminDashboard;
