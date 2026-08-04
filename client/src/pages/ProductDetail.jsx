import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import * as productApi from '../api/productApi';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    productApi.fetchProduct(id)
      .then((res) => setProduct(res.data.data))
      .catch(() => setMessage({ type: 'error', text: 'Product not found' }))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      await addItem(product.id, quantity);
      setMessage({ type: 'success', text: 'Added to cart!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to add to cart' });
    }
  };

  if (loading) return <p className="status-text">Loading...</p>;
  if (!product) return <p className="status-text">Product not found.</p>;

  return (
    <div className="page-container">
      <div className="product-detail">
        <img src={product.image_url || 'https://placehold.co/500x500?text=Product'} alt={product.name} />

        <div className="product-detail-info">
          <span className="product-category">{product.category_name || 'Uncategorized'}</span>
          <h1>{product.name}</h1>
          <p className="product-price-large">₹{Number(product.price).toFixed(2)}</p>
          <p className="product-description">{product.description}</p>
          <p className={`product-stock ${product.stock === 0 ? 'out-of-stock' : ''}`}>
            {product.stock === 0 ? 'Out of stock' : `${product.stock} units in stock`}
          </p>

          {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

          {product.stock > 0 && (
            <div className="add-to-cart-row">
              <input
                type="number"
                min="1"
                max={product.stock}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Math.min(product.stock, Number(e.target.value))))}
              />
              <button className="btn btn-primary" onClick={handleAddToCart}>Add to Cart</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
