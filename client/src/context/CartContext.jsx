import { createContext, useContext, useState, useCallback } from 'react';
import * as cartApi from '../api/cartOrderApi';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadCart = useCallback(async () => {
    if (!user) {
      setCartItems([]);
      return;
    }
    setLoading(true);
    try {
      const res = await cartApi.fetchCart();
      setCartItems(res.data.data);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const addItem = async (productId, quantity = 1) => {
    const res = await cartApi.addToCart(productId, quantity);
    setCartItems(res.data.data);
  };

  const updateItem = async (cartItemId, quantity) => {
    const res = await cartApi.updateCartItem(cartItemId, quantity);
    setCartItems(res.data.data);
  };

  const removeItem = async (cartItemId) => {
    const res = await cartApi.removeCartItem(cartItemId);
    setCartItems(res.data.data);
  };

  const clearCartLocally = () => setCartItems([]);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{ cartItems, loading, loadCart, addItem, updateItem, removeItem, clearCartLocally, cartCount, cartTotal }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
