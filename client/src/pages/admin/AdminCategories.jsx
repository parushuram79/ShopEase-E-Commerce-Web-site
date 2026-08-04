import { useState, useEffect } from 'react';
import * as productApi from '../../api/productApi';

const emptyForm = { name: '', description: '' };

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const res = await productApi.fetchCategories();
      setCategories(res.data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleEdit = (category) => {
    setEditingId(category.id);
    setFormData({ name: category.name, description: category.description || '' });
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await productApi.updateCategory(editingId, formData);
        showMessage('success', 'Category updated');
      } else {
        await productApi.createCategory(formData);
        showMessage('success', 'Category created');
      }
      handleCancel();
      loadCategories();
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category? Products in it will become uncategorized.')) return;
    try {
      await productApi.deleteCategory(id);
      showMessage('success', 'Category deleted');
      loadCategories();
    } catch (err) {
      showMessage('error', 'Failed to delete category');
    }
  };

  return (
    <div>
      {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

      <form className="admin-form" onSubmit={handleSubmit}>
        <h3>{editingId ? 'Edit Category' : 'Add New Category'}</h3>
        <div className="form-grid">
          <div className="form-group">
            <label>Name *</label>
            <input name="name" value={formData.name} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Description</label>
            <input name="description" value={formData.description} onChange={handleChange} />
          </div>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary">{editingId ? 'Update' : 'Add'} Category</button>
          {editingId && <button type="button" className="btn btn-secondary" onClick={handleCancel}>Cancel</button>}
        </div>
      </form>

      <h3>All Categories ({categories.length})</h3>
      {loading ? (
        <p className="status-text">Loading...</p>
      ) : (
        <div className="table-wrapper">
          <table className="student-table">
            <thead><tr><th>Name</th><th>Description</th><th>Actions</th></tr></thead>
            <tbody>
              {categories.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{c.description || '-'}</td>
                  <td className="actions-cell">
                    <button className="btn btn-edit" onClick={() => handleEdit(c)}>Edit</button>
                    <button className="btn btn-delete" onClick={() => handleDelete(c.id)}>Delete</button>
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

export default AdminCategories;
