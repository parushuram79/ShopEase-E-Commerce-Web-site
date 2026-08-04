import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import * as cartOrderApi from '../api/cartOrderApi';

function Checkout() {
  const { cartItems, cartTotal, clearCartLocally } = useCart();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ name: '', address: '', city: '', zip: '', phone: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.address || !formData.city || !formData.zip || !formData.phone) {
      setError('Please fill in all shipping fields.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await cartOrderApi.checkoutOrder(formData);
      clearCartLocally();
      navigate('/my-orders', { state: { orderId: res.data.data.id } });
    } catch (err) {
      setError(err.response?.data?.message || 'Checkout failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (!cartItems.length) {
    return <p className="status-text">Your cart is empty. Add items before checking out.</p>;
  }

  return (
    <div className="page-container">
      <h1>Checkout</h1>

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <h2>Shipping Details</h2>
          {error && <p className="form-error">{error}</p>}

          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input id="name" name="name" value={formData.name} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label htmlFor="address">Address</label>
            <input id="address" name="address" value={formData.address} onChange={handleChange} required />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="city">City</label>
              <input id="city" name="city" value={formData.city} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label htmlFor="zip">ZIP / Postal Code</label>
              <input id="zip" name="zip" value={formData.zip} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="phone">Phone Number</label>
            <input id="phone" name="phone" value={formData.phone} onChange={handleChange} required />
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting ? 'Placing order...' : `Place Order — ₹${cartTotal.toFixed(2)}`}
          </button>
        </form>

        <div className="order-summary">
          <h2>Order Summary</h2>
          {cartItems.map((item) => (
            <div className="summary-row" key={item.cart_item_id}>
              <span>{item.name} × {item.quantity}</span>
              <span>₹{(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div className="summary-row summary-total">
            <span>Total</span>
            <span>₹{cartTotal.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
