import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import './CartPage.css';

export default function CartPage() {
  const { cart, cartTotal, updateQuantity, removeFromCart, cartLoading } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const shipping = cartTotal > 50 ? 0 : 9.99;
  const tax = cartTotal * 0.08;
  const total = cartTotal + shipping + tax;

  if (!cart?.items?.length) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <div className="empty-state-icon">🛒</div>
          <h3>Your cart is empty</h3>
          <p>Add some products to get started!</p>
          <Link to="/products" className="btn btn-primary">Browse Products</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page page-container">
      <div className="page-header">
        <h1 className="page-title">Shopping Cart</h1>
        <p className="page-subtitle">{cart.items.length} item(s)</p>
      </div>

      <div className="cart-layout">
        {/* Items */}
        <div className="cart-items">
          {cart.items.map((item) => (
            <div key={item.product?._id || item._id} className="cart-item card">
              <img
                src={item.product?.image || ''}
                alt={item.product?.name}
                className="cart-item-image"
              />
              <div className="cart-item-info">
                <Link to={`/products/${item.product?._id}`} className="cart-item-name">
                  {item.product?.name}
                </Link>
                <p className="cart-item-price">${item.price?.toFixed(2)} each</p>
                {item.product?.stock <= 5 && item.product?.stock > 0 && (
                  <p className="low-stock">Only {item.product.stock} left!</p>
                )}
              </div>
              <div className="cart-item-controls">
                <div className="qty-control">
                  <button
                    onClick={() => updateQuantity(item.product?._id, item.quantity - 1)}
                    disabled={cartLoading || item.quantity <= 1}
                  >−</button>
                  <span>{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.product?._id, item.quantity + 1)}
                    disabled={cartLoading || item.quantity >= item.product?.stock}
                  >+</button>
                </div>
                <p className="cart-item-total">${(item.price * item.quantity).toFixed(2)}</p>
                <button
                  className="remove-btn"
                  onClick={() => removeFromCart(item.product?._id)}
                  disabled={cartLoading}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="cart-summary card">
          <h2>Order Summary</h2>
          <div className="summary-lines">
            <div className="summary-line">
              <span>Subtotal</span>
              <span>${cartTotal.toFixed(2)}</span>
            </div>
            <div className="summary-line">
              <span>Shipping</span>
              <span>{shipping === 0 ? <span className="free">FREE</span> : `$${shipping.toFixed(2)}`}</span>
            </div>
            <div className="summary-line">
              <span>Tax (8%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
          </div>
          <div className="divider" />
          <div className="summary-total">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
          {cartTotal < 50 && (
            <p className="free-shipping-note">
              Add ${(50 - cartTotal).toFixed(2)} more for free shipping!
            </p>
          )}
          <button
            className="btn btn-primary btn-full btn-lg"
            onClick={() => user ? navigate('/checkout') : navigate('/login')}
            style={{ marginTop: 20 }}
          >
            {user ? 'Proceed to Checkout' : 'Login to Checkout'}
          </button>
          <Link to="/products" className="btn btn-ghost btn-full" style={{ marginTop: 8, textAlign: 'center' }}>
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
