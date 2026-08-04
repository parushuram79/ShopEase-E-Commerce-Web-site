import { useState, useEffect } from 'react';
import * as cartOrderApi from '../api/cartOrderApi';

const statusColors = {
  pending: 'status-pending',
  processing: 'status-processing',
  shipped: 'status-shipped',
  delivered: 'status-delivered',
  cancelled: 'status-cancelled'
};

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    cartOrderApi.fetchMyOrders()
      .then((res) => setOrders(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  const toggleExpand = async (orderId) => {
    if (expandedId === orderId) {
      setExpandedId(null);
      return;
    }
    setExpandedId(orderId);
    const res = await cartOrderApi.fetchOrder(orderId);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, items: res.data.data.items } : o)));
  };

  if (loading) return <p className="status-text">Loading your orders...</p>;
  if (!orders.length) return <p className="status-text">You haven't placed any orders yet.</p>;

  return (
    <div className="page-container">
      <h1>My Orders</h1>

      <div className="orders-list">
        {orders.map((order) => (
          <div className="order-card" key={order.id}>
            <div className="order-card-header" onClick={() => toggleExpand(order.id)}>
              <div>
                <strong>Order #{order.id}</strong>
                <span className="order-date"> — {new Date(order.created_at).toLocaleDateString()}</span>
              </div>
              <span className={`status-badge ${statusColors[order.status]}`}>{order.status}</span>
              <span className="order-total">₹{Number(order.total_amount).toFixed(2)}</span>
            </div>

            {expandedId === order.id && order.items && (
              <div className="order-card-body">
                {order.items.map((item) => (
                  <div className="summary-row" key={item.id}>
                    <span>{item.product_name} × {item.quantity}</span>
                    <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <p className="shipping-info">
                  Shipping to: {order.shipping_name}, {order.shipping_address}, {order.shipping_city} - {order.shipping_zip}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default MyOrders;
