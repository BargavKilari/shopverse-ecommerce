import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { productAPI } from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './ProductDetailPage.css';

const StarRating = ({ rating, size = 16 }) => (
  <div className="stars">
    {[1,2,3,4,5].map(s => (
      <span key={s} className={`star ${s <= Math.round(rating) ? 'filled' : 'empty'}`} style={{ fontSize: size }}>★</span>
    ))}
  </div>
);

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addToCart, cartLoading } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    productAPI.getOne(id)
      .then(res => setProduct(res.data.product))
      .catch(() => toast.error('Product not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => addToCart(product._id, qty);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      await productAPI.addReview(id, reviewForm);
      toast.success('Review submitted!');
      const res = await productAPI.getOne(id);
      setProduct(res.data.product);
      setReviewForm({ rating: 5, comment: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!product) return <div className="page-container"><p>Product not found.</p></div>;

  return (
    <div className="product-detail-page page-container">
      <Link to="/products" className="back-link">← Back to Products</Link>

      <div className="product-detail-grid">
        {/* Image */}
        <div className="detail-image-wrap">
          <img src={product.image} alt={product.name} className="detail-image" />
          {product.stock === 0 && <div className="out-of-stock-overlay">Out of Stock</div>}
        </div>

        {/* Info */}
        <div className="detail-info">
          <span className="product-category">{product.category}</span>
          <h1 className="detail-title">{product.name}</h1>

          <div className="detail-rating">
            <StarRating rating={product.rating} size={18} />
            <span className="rating-score">{product.rating.toFixed(1)}</span>
            <span className="rating-count">({product.numReviews} reviews)</span>
          </div>

          <div className="detail-price">
            <span className="price-main">${product.price.toFixed(2)}</span>
            {product.originalPrice && (
              <>
                <span className="price-original">${product.originalPrice.toFixed(2)}</span>
                <span className="price-discount">
                  -{Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                </span>
              </>
            )}
          </div>

          <p className="detail-description">{product.description}</p>

          <div className="detail-stock">
            {product.stock > 0
              ? <span className="in-stock">✓ In Stock ({product.stock} available)</span>
              : <span className="no-stock">✗ Out of Stock</span>}
          </div>

          {product.stock > 0 && (
            <div className="detail-actions">
              <div className="qty-control">
                <button onClick={() => setQty(q => Math.max(1, q - 1))} disabled={qty <= 1}>−</button>
                <span>{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} disabled={qty >= product.stock}>+</button>
              </div>
              <button
                className="btn btn-primary btn-lg"
                onClick={handleAddToCart}
                disabled={cartLoading}
                style={{ flex: 1 }}
              >
                {cartLoading ? 'Adding...' : '🛒 Add to Cart'}
              </button>
            </div>
          )}

          <div className="detail-tags">
            {product.tags?.map(tag => <span key={tag} className="tag">{tag}</span>)}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="reviews-section">
        <h2 className="reviews-title">Customer Reviews ({product.numReviews})</h2>

        {/* Write Review */}
        {user && (
          <div className="write-review card">
            <h3>Write a Review</h3>
            <form onSubmit={handleReviewSubmit}>
              <div className="form-group">
                <label className="form-label">Rating</label>
                <div className="rating-selector">
                  {[1,2,3,4,5].map(s => (
                    <button
                      key={s} type="button"
                      className={`rating-star ${s <= reviewForm.rating ? 'active' : ''}`}
                      onClick={() => setReviewForm(f => ({ ...f, rating: s }))}
                    >★</button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Comment</label>
                <textarea
                  rows={4} placeholder="Share your experience..."
                  value={reviewForm.comment}
                  onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={submittingReview}>
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        )}

        {/* Reviews List */}
        {product.reviews?.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">💬</div>
            <h3>No reviews yet</h3>
            <p>Be the first to review this product</p>
          </div>
        ) : (
          <div className="reviews-list">
            {product.reviews?.map((r, i) => (
              <div key={i} className="review-item card">
                <div className="review-header">
                  <div className="review-avatar">{r.name[0]}</div>
                  <div>
                    <div className="review-name">{r.name}</div>
                    <StarRating rating={r.rating} size={14} />
                  </div>
                  <span className="review-date">{new Date(r.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="review-comment">{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
