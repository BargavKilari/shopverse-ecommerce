import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productAPI } from '../utils/api';
import ProductCard from '../components/ProductCard';
import './HomePage.css';

const CATEGORIES = [
  { name: 'Electronics', icon: '💻', color: '#6c63ff' },
  { name: 'Fashion', icon: '👗', color: '#f43f5e' },
  { name: 'Sports', icon: '⚽', color: '#22c55e' },
  { name: 'Kitchen', icon: '🍳', color: '#f59e0b' },
  { name: 'Furniture', icon: '🛋️', color: '#06b6d4' },
  { name: 'Books', icon: '📚', color: '#a855f7' },
];

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [newest, setNewest] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const [featuredRes, newestRes] = await Promise.all([
          productAPI.getAll({ sort: 'rating', limit: 4 }),
          productAPI.getAll({ sort: 'newest', limit: 8 }),
        ]);
        setFeatured(featuredRes.data.products);
        setNewest(newestRes.data.products);
      } catch (err) {
        console.error('Failed to load products');
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, []);

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">✦ New Season Collection</div>
          <h1 className="hero-title">
            Discover <span className="hero-accent">Premium</span><br />
            Products Today
          </h1>
          <p className="hero-sub">
            Shop thousands of curated products with fast delivery,
            easy returns, and unbeatable prices.
          </p>
          <div className="hero-actions">
            <Link to="/products" className="btn btn-primary btn-lg">Shop Now</Link>
            <Link to="/products?sort=rating" className="btn btn-secondary btn-lg">Top Rated</Link>
          </div>
          <div className="hero-stats">
            <div className="stat"><span className="stat-num">10K+</span><span className="stat-label">Products</span></div>
            <div className="stat-divider" />
            <div className="stat"><span className="stat-num">50K+</span><span className="stat-label">Customers</span></div>
            <div className="stat-divider" />
            <div className="stat"><span className="stat-num">4.9★</span><span className="stat-label">Rating</span></div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-blob" />
          <div className="hero-grid">
            {['💻', '👟', '🎧', '📱'].map((icon, i) => (
              <div key={i} className="hero-item" style={{ animationDelay: `${i * 0.15}s` }}>
                <span>{icon}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section">
        <div className="page-container">
          <div className="section-header">
            <h2 className="section-title">Shop by Category</h2>
            <p className="section-subtitle">Find exactly what you're looking for</p>
          </div>
          <div className="categories-grid">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.name}
                to={`/products?category=${cat.name}`}
                className="category-card"
                style={{ '--cat-color': cat.color }}
              >
                <span className="category-icon">{cat.icon}</span>
                <span className="category-name">{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Top Rated */}
      <section className="section section-dark">
        <div className="page-container">
          <div className="section-header">
            <h2 className="section-title">Top Rated</h2>
            <p className="section-subtitle">Our highest-rated products by customers</p>
          </div>
          {loading ? (
            <div className="loading-inline"><div className="spinner" /></div>
          ) : (
            <div className="products-grid">
              {featured.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* Newest */}
      <section className="section">
        <div className="page-container">
          <div className="section-header">
            <h2 className="section-title">New Arrivals</h2>
            <p className="section-subtitle">Just added to our collection</p>
          </div>
          {loading ? (
            <div className="loading-inline"><div className="spinner" /></div>
          ) : (
            <>
              <div className="products-grid">
                {newest.map((p) => <ProductCard key={p._id} product={p} />)}
              </div>
              <div className="view-all">
                <Link to="/products" className="btn btn-secondary btn-lg">View All Products</Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Features Banner */}
      <section className="features-banner">
        <div className="page-container">
          <div className="features-grid">
            {[
              { icon: '🚚', title: 'Free Shipping', desc: 'On orders over $50' },
              { icon: '↩️', title: 'Easy Returns', desc: '30-day return policy' },
              { icon: '🔒', title: 'Secure Payment', desc: 'SSL encrypted checkout' },
              { icon: '💬', title: '24/7 Support', desc: 'Always here to help' },
            ].map((f) => (
              <div key={f.title} className="feature-item">
                <span className="feature-icon">{f.icon}</span>
                <div>
                  <h4>{f.title}</h4>
                  <p>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
