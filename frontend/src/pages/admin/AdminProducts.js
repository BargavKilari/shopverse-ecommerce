import React, { useState, useEffect } from 'react';
import { productAPI } from '../../utils/api';
import { toast } from 'react-toastify';
import './Admin.css';

const CATEGORIES = ['Electronics','Furniture','Sports','Fashion','Kitchen','Books','Toys','Other'];
const EMPTY = { name:'', description:'', price:'', category:'Electronics', stock:'', image:'', originalPrice:'' };

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const load = () => {
    setLoading(true);
    productAPI.getAll({ limit: 50, search: search || undefined })
      .then(res => setProducts(res.data.products))
      .catch(() => toast.error('Failed to load products'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search]);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setShowModal(true); };
  const openEdit = (p) => { setEditing(p); setForm({ name: p.name, description: p.description, price: p.price, category: p.category, stock: p.stock, image: p.image, originalPrice: p.originalPrice || '' }); setShowModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await productAPI.update(editing._id, form);
        toast.success('Product updated!');
      } else {
        await productAPI.create(form);
        toast.success('Product created!');
      }
      setShowModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await productAPI.delete(id);
      toast.success('Product deleted');
      load();
    } catch { toast.error('Delete failed'); }
  };

  return (
    <div className="page-container">
      <div className="admin-page-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">{products.length} products</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Product</button>
      </div>

      <div className="admin-toolbar">
        <input placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 300 }} />
      </div>

      {loading ? <div className="loading-inline"><div className="spinner" /></div> : (
        <div className="admin-table-wrap card">
          <table className="admin-table">
            <thead>
              <tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Rating</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p._id}>
                  <td>
                    <div className="table-product">
                      <img src={p.image} alt={p.name} className="table-product-img" />
                      <span className="table-product-name">{p.name}</span>
                    </div>
                  </td>
                  <td><span className="badge badge-user">{p.category}</span></td>
                  <td>${p.price.toFixed(2)}</td>
                  <td><span className={p.stock === 0 ? 'text-error' : p.stock <= 10 ? 'text-warning' : ''}>{p.stock}</span></td>
                  <td>⭐ {p.rating.toFixed(1)} ({p.numReviews})</td>
                  <td>
                    <div className="table-actions">
                      <button className="btn btn-secondary btn-sm" onClick={() => openEdit(p)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p._id, p.name)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editing ? 'Edit Product' : 'Add Product'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSave} className="modal-form">
              <div className="form-group"><label className="form-label">Name</label><input value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} required /></div>
              <div className="form-group"><label className="form-label">Description</label><textarea rows={3} value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} required /></div>
              <div className="form-row">
                <div className="form-group"><label className="form-label">Price ($)</label><input type="number" step="0.01" min="0" value={form.price} onChange={e => setForm(f => ({...f, price: e.target.value}))} required /></div>
                <div className="form-group"><label className="form-label">Original Price ($)</label><input type="number" step="0.01" min="0" value={form.originalPrice} onChange={e => setForm(f => ({...f, originalPrice: e.target.value}))} placeholder="Optional" /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label className="form-label">Category</label><select value={form.category} onChange={e => setForm(f => ({...f, category: e.target.value}))}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></div>
                <div className="form-group"><label className="form-label">Stock</label><input type="number" min="0" value={form.stock} onChange={e => setForm(f => ({...f, stock: e.target.value}))} required /></div>
              </div>
              <div className="form-group"><label className="form-label">Image URL</label><input value={form.image} onChange={e => setForm(f => ({...f, image: e.target.value}))} placeholder="https://..." /></div>
              {form.image && <img src={form.image} alt="preview" style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 8, marginBottom: 16 }} />}
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Product'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
