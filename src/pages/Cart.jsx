import { Link, useNavigate} from 'react-router-dom';
import { FaTrash, FaShoppingBag, FaArrowLeft, FaShieldAlt } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, subtotal, shipping, tax, total, cartCount } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // BLOCK ADMIN from accessing cart
  if (user?.isAdmin) {
    return (
      <div className="container">
        <div className="empty-cart">
          <FaShieldAlt size={60} color="#f59e0b" />
          <h2>Admin Account — Cart Disabled</h2>
          <p>
            Admin accounts are for store management only. 
            You cannot make purchases with an admin account.
          </p>
          <p style={{ color: 'var(--text-light)', fontSize: '0.9rem', marginBottom: '24px' }}>
            To test shopping, please logout and login as a customer:
            <br />
            <strong>Email:</strong> john@example.com | <strong>Password:</strong> password123
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Link to="/admin" className="btn btn-primary">Go to Dashboard</Link>
            <Link to="/products" className="btn btn-outline">Browse Products</Link>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="container">
        <div className="empty-cart">
          <FaShoppingBag size={60} color="#e2e8f0" />
          <h2>Your cart is empty</h2>
          <p>
            {user
              ? `Hi ${user.name}! Looks like you haven't added anything to your cart yet.`
              : "Looks like you haven't added anything to your cart yet."
            }
          </p>
          <Link to="/products" className="btn btn-primary">Start Shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <h1>
          Shopping Cart ({cartCount} items)
          {user && (
            <span style={{ fontSize: '0.9rem', fontWeight: 400, color: 'var(--text-light)', marginLeft: '12px' }}>
              — {user.name}'s Cart
            </span>
          )}
        </h1>

        <div className="cart-layout">
          <div className="cart-items">
            {cartItems.map(item => (
              <div key={item._id} className="cart-item">
                <img src={item.image} alt={item.name} className="cart-item-image" />
                <div className="cart-item-info">
                  <Link to={`/products/${item._id}`}><h3>{item.name}</h3></Link>
                  <p className="price">${item.price.toFixed(2)}</p>
                </div>
                <div className="cart-item-actions">
                  <div className="qty-controls" style={{ border: '2px solid var(--border)', borderRadius: 'var(--radius)' }}>
                    <button
                      style={{ padding: '6px 12px', background: 'var(--bg)', border: 'none', cursor: 'pointer' }}
                      onClick={() => updateQuantity(item._id, item.quantity - 1)}
                    >−</button>
                    <span style={{ padding: '6px 14px', fontWeight: 600 }}>{item.quantity}</span>
                    <button
                      style={{ padding: '6px 12px', background: 'var(--bg)', border: 'none', cursor: 'pointer' }}
                      onClick={() => updateQuantity(item._id, Math.min(item.quantity + 1, item.countInStock))}
                    >+</button>
                  </div>
                  <span style={{ fontWeight: 700, minWidth: '70px', textAlign: 'right' }}>
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                  <button className="remove-btn" onClick={() => removeFromCart(item._id)}>
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h2>Order Summary</h2>
            <div className="cart-summary-row">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="cart-summary-row">
              <span>Shipping</span>
              <span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
            </div>
            <div className="cart-summary-row">
              <span>Tax (8%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="cart-summary-total">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <button
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={() => navigate(user ? '/checkout' : '/login')}
            >
              {user ? 'Proceed to Checkout' : 'Login to Checkout'}
            </button>
            <Link to="/products" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: '8px', marginTop: '12px', color: 'var(--primary)', fontSize: '0.9rem'
            }}>
              <FaArrowLeft /> Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;