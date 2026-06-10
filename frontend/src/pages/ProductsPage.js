import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productAPI } from '../utils/api';
import ProductCard from '../components/ProductCard';
import './ProductsPage.css';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
];

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');

  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = parseInt(searchParams.get('page') || '1');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productAPI.getAll({ category, sort, page, limit: 12, search: search || undefined });
      setProducts(res.data.products);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  }, [category, sort, page, search]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    productAPI.getCategories().then((res) => setCategories(res.data.categories)).catch(() => {});
  }, []);

  const updateParam = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value); else params.delete(key);
    params.delete('page');
    setSearchParams(params);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    if (search) params.set('search', search); else params.delete('search');
    params.delete('page');
    setSearchParams(params);
  };

  return (
    <div className="products-page">
      <div className="products-header">
        <div className="products-header-inner">
          <div>
            <h1 className="page-title">{category || 'All Products'}</h1>
            <p className="page-subtitle">{pagination.total || 0} products found</p>
          </div>
          <form className="search-form" onSubmit={handleSearch}>
            <input
              type="text" placeholder="Search products..."
              value={search} onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
            <button type="submit" className="search-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
            </button>
          </form>
        </div>
      </div>

      <div className="products-layout">
        {/* Sidebar */}
        <aside className="filters-sidebar">
          <div className="filter-section">
            <h3>Categories</h3>
            <button
              className={`filter-option ${!category ? 'active' : ''}`}
              onClick={() => updateParam('category', '')}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                className={`filter-option ${category === cat ? 'active' : ''}`}
                onClick={() => updateParam('category', cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="filter-section">
            <h3>Sort By</h3>
            {SORT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                className={`filter-option ${sort === opt.value ? 'active' : ''}`}
                onClick={() => updateParam('sort', opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </aside>

        {/* Products */}
        <div className="products-main">
          {loading ? (
            <div className="loading-inline"><div className="spinner" /></div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🔍</div>
              <h3>No products found</h3>
              <p>Try adjusting your filters or search terms</p>
            </div>
          ) : (
            <>
              <div className="products-grid">
                {products.map((p) => <ProductCard key={p._id} product={p} />)}
              </div>

              {pagination.pages > 1 && (
                <div className="pagination">
                  <button
                    className="btn btn-secondary btn-sm"
                    disabled={page <= 1}
                    onClick={() => updateParam('page', page - 1)}
                  >← Previous</button>
                  <span className="page-info">Page {page} of {pagination.pages}</span>
                  <button
                    className="btn btn-secondary btn-sm"
                    disabled={page >= pagination.pages}
                    onClick={() => updateParam('page', page + 1)}
                  >Next →</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
