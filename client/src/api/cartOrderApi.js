import api from './axiosInstance';

export const fetchCart = () => api.get('/cart');
export const addToCart = (productId, quantity = 1) => api.post('/cart', { productId, quantity });
export const updateCartItem = (cartItemId, quantity) => api.put(`/cart/${cartItemId}`, { quantity });
export const removeCartItem = (cartItemId) => api.delete(`/cart/${cartItemId}`);

export const checkoutOrder = (shippingInfo) => api.post('/orders/checkout', shippingInfo);
export const fetchMyOrders = () => api.get('/orders/my-orders');
export const fetchOrder = (id) => api.get(`/orders/${id}`);
export const fetchAllOrders = () => api.get('/orders');
export const updateOrderStatus = (id, status) => api.put(`/orders/${id}/status`, { status });
