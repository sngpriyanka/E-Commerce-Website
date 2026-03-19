import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import {FaMapMarkerAlt} from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import toast from 'react-hot-toast';

const Checkout = () => {
  const { cartItems, subtotal, shipping, tax, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    fullName: '', address: '', city: '', postalCode: '', country: ''
  });

  // BLOCK ADMIN from checkout
  if (user?.isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (user?.isAdmin) {
      toast.error('Admin accounts cannot place orders');
      return;
    }

    if (cartItems.length === 0) return toast.error('Your cart is empty');

    setLoading(true);
    try {
      const orderData = {
        items: cartItems.map(item => ({
          product: item._id,
          quantity: item.quantity
        })),
        shippingAddress: form,
        paymentMethod: 'Credit Card'
      };

      const { data } = await API.post('/orders', orderData);
      clearCart();
      toast.success('Order placed successfully!');
      navigate(`/order-success/${data._id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to place order');
    }
    setLoading(false);
  };

  if (cartItems.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="checkout-page">
      <div className="container">
        <h1>Checkout</h1>

        <div className="checkout-layout">
          <form className="checkout-form" onSubmit={handleSubmit}>
            <h2><FaMapMarkerAlt style={{ marginRight: '6px' }} /> Shipping Address</h2>

            <div className="form-group">
              <label>Full Name</label>
              <input type="text" name="fullName" value={form.fullName}
                onChange={handleChange} placeholder="John Doe" required />
            </div>

            <div className="form-group">
              <label>Address</label>
              <input type="text" name="address" value={form.address}
                onChange={handleChange} placeholder="123 Main Street" required />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label>City</label>
                <input type="text" name="city" value={form.city}
                  onChange={handleChange} placeholder="New York" required />
              </div>
              <div className="form-group">
                <label>Postal Code</label>
                <input type="text" name="postalCode" value={form.postalCode}
                  onChange={handleChange} placeholder="10001" required />
              </div>
            </div>

            <div className="form-group">
              <label>Country</label>
              <input type="text" name="country" value={form.country}
                onChange={handleChange} placeholder="United States" required />
            </div>

            <h2 style={{ marginTop: '24px' }}>💳 Payment</h2>
            <div className="form-group">
              <div style={{
                padding: '16px', background: 'var(--bg)',
                borderRadius: 'var(--radius)', color: 'var(--text-light)'
              }}>
                <p>💳 Credit Card (Simulated - no real payment)</p>
              </div>
            </div>

            <button type="submit" className="btn btn-primary"
              style={{ width: '100%', padding: '16px', fontSize: '1.05rem' }}
              disabled={loading}>
              {loading ? 'Placing Order...' : `Place Order - $${total.toFixed(2)}`}
            </button>
          </form>

          <div className="order-summary">
            <h2>Order Summary</h2>
            {cartItems.map(item => (
              <div key={item._id} className="order-summary-item">
                <span className="item-name">{item.name} × {item.quantity}</span>
                <span>${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <hr style={{ margin: '12px 0', border: 'none', borderTop: '1px solid var(--border)' }} />
            <div className="cart-summary-row">
              <span>Subtotal</span><span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="cart-summary-row">
              <span>Shipping</span>
              <span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
            </div>
            <div className="cart-summary-row">
              <span>Tax</span><span>${tax.toFixed(2)}</span>
            </div>
            <div className="cart-summary-total">
              <span>Total</span><span>${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;