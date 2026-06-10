import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { orderAPI, productAPI, userAPI } from '../../utils/api';
import './Admin.css';

const statusClass = (s) => s?.toLowerCase().replace(' ', '-');

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [productCount, setProductCount] = useState(0);
  const [userCount, setUserCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      orderAPI.getStats(),
      productAPI.getAll({ limit: 1 }),
      userAPI.getAll({ limit: 1 }),
    ]).then(([statsRes, prodRes, userRes]) => {
      setStats(statsRes.data.stats);
      setProductCount(prodRes.data.pagination.total);
      setUserCount(userRes.data.pagination.total);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  const statusMap = {};
  stats?.statusCounts?.forEach(s => { statusMap[s._id] = s.count; });

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-subtitle">Welcome to your store overview</p>
      </div>

      {/* Stat Cards */}
      <div className="admin-stats-grid">
        {[
          { label: 'Total Revenue', value: `$${(stats?.totalRevenue || 0).toFixed(2)}`, icon: '💰', color: '#22c55e' },
          { label: 'Total Orders', value: stats?.totalOrders || 0, icon: '📦', color: '#6c63ff' },
          { label: 'Products', value: productCount, icon: '🛍️', color: '#f59e0b' },
          { label: 'Customers', value: userCount, icon: '👥', color: '#06b6d4' },
        ].map(card => (
          <div key={card.label} className="stat-card card" style={{ '--stat-color': card.color }}>
            <div className="stat-card-icon">{card.icon}</div>
            <div>
              <p className="stat-card-value">{card.value}</p>
              <p className="stat-card-label">{card.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Order Status Breakdown */}
      <div className="admin-grid">
        <div className="card admin-section">
          <h2>Orders by Status</h2>
          <div className="status-breakdown">
            {['Pending','Confirmed','Processing','Shipped','Delivered','Cancelled'].map(s => (
              <div key={s} className="status-row">
                <span className={`badge badge-${statusClass(s)}`}>{s}</span>
                <div className="status-bar-wrap">
                  <div
                    className="status-bar"
                    style={{ width: `${Math.min(100, ((statusMap[s] || 0) / (stats?.totalOrders || 1)) * 100)}%`, background: 'var(--accent)' }}
                  />
                </div>
                <span className="status-count">{statusMap[s] || 0}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="card admin-section">
          <div className="admin-section-header">
            <h2>Recent Orders</h2>
            <Link to="/admin/orders" className="btn btn-ghost btn-sm">View All</Link>
          </div>
          <div className="recent-orders">
            {stats?.recentOrders?.map(order => (
              <Link to={`/orders/${order._id}`} key={order._id} className="recent-order-row">
                <div>
                  <p className="recent-order-num">#{order.orderNumber}</p>
                  <p className="recent-order-user">{order.user?.name}</p>
                </div>
                <div className="recent-order-right">
                  <span className={`badge badge-${statusClass(order.status)}`}>{order.status}</span>
                  <p className="recent-order-amount">${order.totalAmount?.toFixed(2)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="admin-quick-links">
        {[
          { to: '/admin/products', icon: '🛍️', title: 'Manage Products', desc: 'Add, edit, remove products' },
          { to: '/admin/orders', icon: '📦', title: 'Manage Orders', desc: 'View and update order statuses' },
          { to: '/admin/users', icon: '👥', title: 'Manage Users', desc: 'View and manage customers' },
        ].map(link => (
          <Link to={link.to} key={link.to} className="quick-link-card card">
            <span className="quick-link-icon">{link.icon}</span>
            <h3>{link.title}</h3>
            <p>{link.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
