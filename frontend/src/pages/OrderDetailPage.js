import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { orderAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './OrderDetailPage.css';

const statusClass = (s) => s?.toLowerCase().replace(' ', '-');

const STEPS = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];

export default function OrderDetailPage() {
  const { id } = useParams();
  const { isAdmin } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    orderAPI.getOne(id)
      .then(res => setOrder(res.data.order))
      .catch(() => toast.error('Order not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    setCancelling(true);
    try {
      const res = await orderAPI.cancel(id);
      setOrder(res.data.order);
      toast.success('Order cancelled');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel order');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!order) return <div className="page-container"><p>Order not found.</p></div>;

  const stepIdx = STEPS.indexOf(order.status);

  return (
    <div className="page-container">
      <Link to="/orders" className="back-link">← Back to Orders</Link>

      <div className="order-detail-header">
        <div>
          <h1 className="page-title">Order #{order.orderNumber}</h1>
          <p className="page-subtitle">{new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <span className={`badge badge-${statusClass(order.status)}`} style={{ fontSize: 14, padding: '8px 16px' }}>{order.status}</span>
      </div>

      {/* Progress */}
      {order.status !== 'Cancelled' && (
        <div className="order-progress card">
          <div className="progress-steps">
            {STEPS.map((step, i) => (
              <div key={step} className={`progress-step ${i <= stepIdx ? 'done' : ''} ${i === stepIdx ? 'current' : ''}`}>
                <div className="step-circle">{i < stepIdx ? '✓' : i + 1}</div>
                <span className="step-label">{step}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="order-detail-grid">
        <div className="order-detail-main">
          {/* Items */}
          <div className="card order-section">
            <h2>Items Ordered</h2>
            {order.items.map((item, i) => (
              <div key={i} className="order-detail-item">
                <img src={item.image || item.product?.image} alt={item.name} />
                <div className="order-detail-item-info">
                  <p className="item-name">{item.name}</p>
                  <p className="item-qty">Qty: {item.quantity} × ${item.price.toFixed(2)}</p>
                </div>
                <span className="item-subtotal">${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          {/* Status History */}
          <div className="card order-section">
            <h2>Status History</h2>
            <div className="status-history">
              {order.statusHistory?.map((h, i) => (
                <div key={i} className="history-item">
                  <div className="history-dot" />
                  <div>
                    <p className="history-status">{h.status}</p>
                    <p className="history-note">{h.note}</p>
                    <p className="history-time">{new Date(h.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="order-detail-side">
          {/* Summary */}
          <div className="card order-section">
            <h2>Order Summary</h2>
            <div className="summary-line"><span>Subtotal</span><span>${order.subtotal.toFixed(2)}</span></div>
            <div className="summary-line"><span>Shipping</span><span>{order.shippingCost === 0 ? 'FREE' : `$${order.shippingCost.toFixed(2)}`}</span></div>
            <div className="summary-line"><span>Tax</span><span>${order.tax.toFixed(2)}</span></div>
            <div className="divider" />
            <div className="summary-total"><span>Total</span><span>${order.totalAmount.toFixed(2)}</span></div>
            <div className="divider" />
            <div className="summary-line"><span>Payment</span><span>{order.paymentMethod}</span></div>
            {order.trackingNumber && (
              <div className="summary-line"><span>Tracking</span><span className="tracking-num">{order.trackingNumber}</span></div>
            )}
          </div>

          {/* Shipping */}
          <div className="card order-section">
            <h2>Shipping Address</h2>
            <div className="shipping-address">
              <p>{order.shippingAddress.fullName}</p>
              <p>{order.shippingAddress.street}</p>
              <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</p>
              <p>{order.shippingAddress.country}</p>
              {order.shippingAddress.phone && <p>{order.shippingAddress.phone}</p>}
            </div>
          </div>

          {/* Actions */}
          {!isAdmin && !['Shipped', 'Delivered', 'Cancelled'].includes(order.status) && (
            <button className="btn btn-danger btn-full" onClick={handleCancel} disabled={cancelling}>
              {cancelling ? 'Cancelling...' : 'Cancel Order'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
