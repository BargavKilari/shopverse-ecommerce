import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { orderAPI } from '../utils/api';
import { toast } from 'react-toastify';
import './CheckoutPage.css';

const PAYMENT_METHODS = ['Credit Card', 'Debit Card', 'PayPal', 'Cash on Delivery'];

export default function CheckoutPage() {
  const { cart, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [placing, setPlacing] = useState(false);
  const [form, setForm] = useState({
    fullName: '', street: '', city: '', state: '', zipCode: '', country: 'US', phone: '',
    paymentMethod: 'Credit Card',
  });

  const shipping = cartTotal > 50 ? 0 : 9.99;
  const tax = cartTotal * 0.08;
  const total = cartTotal + shipping + tax;

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPlacing(true);
    try {
      const { paymentMethod, ...shippingAddress } = form;
      const res = await orderAPI.create({ shippingAddress, paymentMethod });
      await clearCart();
      toast.success('Order placed successfully!');
      navigate(`/orders/${res.data.order._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  if (!cart?.items?.length) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="checkout-page page-container">
      <div className="page-header">
        <h1 className="page-title">Checkout</h1>
      </div>

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <div className="checkout-section card">
            <h2>Shipping Address</h2>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input name="fullName" value={form.fullName} onChange={handleChange} required placeholder="John Doe" />
            </div>
            <div className="form-group">
              <label className="form-label">Street Address</label>
              <input name="street" value={form.street} onChange={handleChange} required placeholder="123 Main St" />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">City</label>
                <input name="city" value={form.city} onChange={handleChange} required placeholder="New York" />
              </div>
              <div className="form-group">
                <label className="form-label">State</label>
                <input name="state" value={form.state} onChange={handleChange} required placeholder="NY" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">ZIP Code</label>
                <input name="zipCode" value={form.zipCode} onChange={handleChange} required placeholder="10001" />
              </div>
              <div className="form-group">
                <label className="form-label">Country</label>
                <input name="country" value={form.country} onChange={handleChange} required placeholder="US" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Phone (optional)</label>
              <input name="phone" value={form.phone} onChange={handleChange} placeholder="+1 234 567 8900" />
            </div>
          </div>

          <div className="checkout-section card">
            <h2>Payment Method</h2>
            <div className="payment-options">
              {PAYMENT_METHODS.map(m => (
                <label key={m} className={`payment-option ${form.paymentMethod === m ? 'selected' : ''}`}>
                  <input type="radio" name="paymentMethod" value={m} checked={form.paymentMethod === m} onChange={handleChange} />
                  <span>{m}</span>
                </label>
              ))}
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={placing}>
            {placing ? 'Placing Order...' : `Place Order — $${total.toFixed(2)}`}
          </button>
        </form>

        {/* Order Summary */}
        <div className="checkout-summary">
          <div className="card" style={{ padding: 24 }}>
            <h2>Order Summary</h2>
            <div className="summary-items">
              {cart.items.map(item => (
                <div key={item.product?._id} className="summary-item">
                  <img src={item.product?.image} alt={item.product?.name} />
                  <div className="summary-item-info">
                    <p className="summary-item-name">{item.product?.name}</p>
                    <p className="summary-item-qty">Qty: {item.quantity}</p>
                  </div>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="divider" />
            <div className="summary-line"><span>Subtotal</span><span>${cartTotal.toFixed(2)}</span></div>
            <div className="summary-line"><span>Shipping</span><span>{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span></div>
            <div className="summary-line"><span>Tax</span><span>${tax.toFixed(2)}</span></div>
            <div className="divider" />
            <div className="summary-total"><span>Total</span><span>${total.toFixed(2)}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
