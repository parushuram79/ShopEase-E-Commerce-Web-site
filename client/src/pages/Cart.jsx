import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

function Cart() {
  const { cartItems, loading, loadCart, updateItem, removeItem, cartTotal } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const handleQuantityChange = (cartItemId, value, maxStock) => {
    const qty = Math.max(1, Math.min(maxStock, Number(value)));
    updateItem(cartItemId, qty);
  };

  if (loading) return <p className="status-text">Loading cart...</p>;

  if (!cartItems.length) {
    return (
      <div className="page-container">
        <p className="status-text">
          Your cart is empty. <Link to="/">Browse products</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <h1>Your Cart</h1>

      <div className="cart-list">
        {cartItems.map((item) => (
          <div className="cart-row" key={item.cart_item_id}>
            <img src={item.image_url || 'https://placehold.co/100x100?text=Item'} alt={item.name} />
            <div className="cart-row-info">
              <h3>{item.name}</h3>
              <p>₹{Number(item.price).toFixed(2)} each</p>
            </div>
            <input
              type="number"
              min="1"
              max={item.stock}
              value={item.quantity}
              onChange={(e) => handleQuantityChange(item.cart_item_id, e.target.value, item.stock)}
            />
            <p className="cart-row-subtotal">₹{(item.price * item.quantity).toFixed(2)}</p>
            <button className="btn btn-delete" onClick={() => removeItem(item.cart_item_id)}>Remove</button>
          </div>
        ))}
      </div>

      <div className="cart-summary">
        <h2>Total: ₹{cartTotal.toFixed(2)}</h2>
        <button className="btn btn-primary" onClick={() => navigate('/checkout')}>
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
}

export default Cart;
