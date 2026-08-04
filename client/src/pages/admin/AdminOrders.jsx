import { useState, useEffect } from 'react';
import * as cartOrderApi from '../../api/cartOrderApi';

const statusOptions = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const statusColors = {
  pending: 'status-pending',
  processing: 'status-processing',
  shipped: 'status-shipped',
  delivered: 'status-delivered',
  cancelled: 'status-cancelled'
};

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [message, setMessage] = useState(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await cartOrderApi.fetchAllOrders();
      setOrders(res.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const toggleExpand = async (orderId) => {
    if (expandedId === orderId) {
      setExpandedId(null);
      return;
    }
    setExpandedId(orderId);
    const res = await cartOrderApi.fetchOrder(orderId);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, items: res.data.data.items } : o)));
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await cartOrderApi.updateOrderStatus(orderId, newStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
      showMessage('success', `Order #${orderId} marked as ${newStatus}`);
    } catch (err) {
      showMessage('error', 'Failed to update order status');
    }
  };

  if (loading) return <p className="status-text">Loading orders...</p>;
  if (!orders.length) return <p className="status-text">No orders have been placed yet.</p>;

  return (
    <div>
      {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

      <h3>All Orders ({orders.length})</h3>

      <div className="orders-list">
        {orders.map((order) => (
          <div className="order-card" key={order.id}>
            <div className="order-card-header" onClick={() => toggleExpand(order.id)}>
              <div>
                <strong>Order #{order.id}</strong>
                <span className="order-date"> — {order.customer_name} ({order.customer_email})</span>
              </div>
              <span className={`status-badge ${statusColors[order.status]}`}>{order.status}</span>
              <span className="order-total">₹{Number(order.total_amount).toFixed(2)}</span>
            </div>

            {expandedId === order.id && (
              <div className="order-card-body">
                {order.items?.map((item) => (
                  <div className="summary-row" key={item.id}>
                    <span>{item.product_name} × {item.quantity}</span>
                    <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <p className="shipping-info">
                  Shipping to: {order.shipping_name}, {order.shipping_address}, {order.shipping_city} - {order.shipping_zip}, Ph: {order.shipping_phone}
                </p>

                <div className="status-update-row">
                  <label>Update status:</label>
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                  >
                    {statusOptions.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default AdminOrders;
