import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { orderAPI } from '../../utils/api';
import { toast } from 'react-toastify';
import './Admin.css';

const STATUSES = ['Pending','Confirmed','Processing','Shipped','Delivered','Cancelled','Refunded'];
const statusClass = (s) => s?.toLowerCase().replace(' ', '-');

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [statusForm, setStatusForm] = useState({ status: '', note: '', trackingNumber: '' });
  const [updating, setUpdating] = useState(false);

  const load = () => {
    setLoading(true);
    orderAPI.getAllAdmin({ status: filterStatus || undefined, limit: 50 })
      .then(res => setOrders(res.data.orders))
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filterStatus]);

  const openUpdate = (order) => {
    setSelected(order);
    setStatusForm({ status: order.status, note: '', trackingNumber: order.trackingNumber || '' });
    setShowModal(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      await orderAPI.updateStatus(selected._id, statusForm);
      toast.success('Order status updated!');
      setShowModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setUpdating(false); }
  };

  return (
    <div className="page-container">
      <div className="admin-page-header">
        <div>
          <h1 className="page-title">Orders</h1>
          <p className="page-subtitle">{orders.length} orders</p>
        </div>
      </div>

      <div className="admin-toolbar">
        <div className="status-filters">
          <button className={`filter-chip ${!filterStatus ? 'active' : ''}`} onClick={() => setFilterStatus('')}>All</button>
          {STATUSES.map(s => (
            <button key={s} className={`filter-chip ${filterStatus === s ? 'active' : ''}`} onClick={() => setFilterStatus(s)}>{s}</button>
          ))}
        </div>
      </div>

      {loading ? <div className="loading-inline"><div className="spinner" /></div> : (
        <div className="admin-table-wrap card">
          <table className="admin-table">
            <thead>
              <tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order._id}>
                  <td><Link to={`/orders/${order._id}`} className="order-link">#{order.orderNumber}</Link></td>
                  <td>
                    <p style={{ fontWeight: 600, fontSize: 14 }}>{order.user?.name}</p>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{order.user?.email}</p>
                  </td>
                  <td>{order.items?.length} item(s)</td>
                  <td style={{ fontWeight: 700, fontFamily: 'Syne, sans-serif' }}>${order.totalAmount?.toFixed(2)}</td>
                  <td><span className={`badge badge-${statusClass(order.status)}`}>{order.status}</span></td>
                  <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button className="btn btn-secondary btn-sm" onClick={() => openUpdate(order)}>Update</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && selected && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Update Order #{selected.orderNumber}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleUpdate} className="modal-form">
              <div className="form-group">
                <label className="form-label">Status</label>
                <select value={statusForm.status} onChange={e => setStatusForm(f => ({ ...f, status: e.target.value }))}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Tracking Number (optional)</label>
                <input placeholder="e.g. TRK123456789" value={statusForm.trackingNumber} onChange={e => setStatusForm(f => ({ ...f, trackingNumber: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Note (optional)</label>
                <textarea rows={3} placeholder="Internal note about this update..." value={statusForm.note} onChange={e => setStatusForm(f => ({ ...f, note: e.target.value }))} />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={updating}>{updating ? 'Updating...' : 'Update Status'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
