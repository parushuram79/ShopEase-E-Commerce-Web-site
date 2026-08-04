import { useState, useEffect } from 'react';
import * as productApi from '../../api/productApi';

const emptyForm = { name: '', description: '', price: '', stock: '', image_url: '', category_id: '' };

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        productApi.fetchProducts(),
        productApi.fetchCategories()
      ]);
      setProducts(productsRes.data.data);
      setCategories(categoriesRes.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleEdit = (product) => {
    setEditingId(product.id);
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price,
      stock: product.stock,
      image_url: product.image_url || '',
      category_id: product.category_id || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock),
        category_id: formData.category_id || null
      };
      if (editingId) {
        await productApi.updateProduct(editingId, payload);
        showMessage('success', 'Product updated');
      } else {
        await productApi.createProduct(payload);
        showMessage('success', 'Product created');
      }
      handleCancel();
      loadData();
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await productApi.deleteProduct(id);
      showMessage('success', 'Product deleted');
      loadData();
    } catch (err) {
      showMessage('error', 'Failed to delete product');
    }
  };

  return (
    <div>
      {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

      <form className="admin-form" onSubmit={handleSubmit}>
        <h3>{editingId ? 'Edit Product' : 'Add New Product'}</h3>
        <div className="form-grid">
          <div className="form-group">
            <label>Name *</label>
            <input name="name" value={formData.name} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Price (₹) *</label>
            <input name="price" type="number" step="0.01" min="0" value={formData.price} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Stock *</label>
            <input name="stock" type="number" min="0" value={formData.stock} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Category</label>
            <select name="category_id" value={formData.category_id} onChange={handleChange}>
              <option value="">Uncategorized</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group form-group-full">
            <label>Image URL</label>
            <input name="image_url" value={formData.image_url} onChange={handleChange} placeholder="https://..." />
          </div>
          <div className="form-group form-group-full">
            <label>Description</label>
            <textarea name="description" value={formData.description} onChange={handleChange} rows={3} />
          </div>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary">{editingId ? 'Update' : 'Add'} Product</button>
          {editingId && <button type="button" className="btn btn-secondary" onClick={handleCancel}>Cancel</button>}
        </div>
      </form>

      <h3>All Products ({products.length})</h3>
      {loading ? (
        <p className="status-text">Loading...</p>
      ) : (
        <div className="table-wrapper">
          <table className="student-table">
            <thead>
              <tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.category_name || '-'}</td>
                  <td>₹{Number(p.price).toFixed(2)}</td>
                  <td>{p.stock}</td>
                  <td className="actions-cell">
                    <button className="btn btn-edit" onClick={() => handleEdit(p)}>Edit</button>
                    <button className="btn btn-delete" onClick={() => handleDelete(p.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminProducts;
