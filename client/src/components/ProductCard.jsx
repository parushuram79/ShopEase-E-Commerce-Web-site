import { Link } from 'react-router-dom';

function ProductCard({ product }) {
  return (
    <div className="product-card">
      <Link to={`/products/${product.id}`}>
        <img src={product.image_url || 'https://placehold.co/400x400?text=Product'} alt={product.name} />
      </Link>
      <div className="product-card-body">
        <span className="product-category">{product.category_name || 'Uncategorized'}</span>
        <h3>
          <Link to={`/products/${product.id}`}>{product.name}</Link>
        </h3>
        <p className="product-price">₹{Number(product.price).toFixed(2)}</p>
        <p className={`product-stock ${product.stock === 0 ? 'out-of-stock' : ''}`}>
          {product.stock === 0 ? 'Out of stock' : `${product.stock} in stock`}
        </p>
      </div>
    </div>
  );
}

export default ProductCard;
