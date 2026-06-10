import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { orderAPI } from '../utils/api';
import './OrdersPage.css';

const statusClass = (s) => s?.toLowerCase().replace(' ', '-');

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderAPI.getMyOrders()
      .then(res => setOrders(res.data.orders))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">My Orders</h1>
        <p className="page-subtitle">{orders.length} order(s)</p>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📦</div>
          <h3>No orders yet</h3>
          <p>Start shopping to see your orders here</p>
          <Link to="/products" className="btn btn-primary">Browse Products</Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map(order => (
            <Link to={`/orders/${order._id}`} key={order._id} className="order-card card">
              <div className="order-card-header">
                <div>
                  <p className="order-number">#{order.orderNumber}</p>
                  <p className="order-date">{new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                <span className={`badge badge-${statusClass(order.status)}`}>{order.status}</span>
              </div>
              <div className="order-items-preview">
                {order.items.slice(0, 3).map((item, i) => (
                  <img key={i} src={item.image || item.product?.image} alt={item.name} className="order-item-thumb" />
                ))}
                {order.items.length > 3 && <span className="order-more-items">+{order.items.length - 3}</span>}
              </div>
              <div className="order-card-footer">
                <span>{order.items.length} item(s)</span>
                <span className="order-total">${order.totalAmount.toFixed(2)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
