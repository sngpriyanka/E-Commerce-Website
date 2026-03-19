import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  FaShoppingCart, FaUser, FaSignOutAlt, FaBars, FaTimes,
  FaTachometerAlt, FaBoxOpen, FaShieldAlt
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path ? 'nav-link active' : 'nav-link';

  const isAdmin = user?.isAdmin;

  return (
    <nav className="navbar">
      <div className="container">
        <Link to="/" className="navbar-brand">🛍️ ShopHub</Link>

        <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
        </button>

        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <Link to="/" className={isActive('/')} onClick={() => setMenuOpen(false)}>
            Home
          </Link>
          <Link to="/products" className={isActive('/products')} onClick={() => setMenuOpen(false)}>
            Products
          </Link>

          {/* CART — Only show for NON-ADMIN users */}
          {!isAdmin && (
            <Link to="/cart" className={isActive('/cart')} onClick={() => setMenuOpen(false)}>
              <FaShoppingCart />
              Cart
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>
          )}

          {user ? (
            <>
              {/* ORDERS — Different labels for admin vs user */}
              <Link to="/my-orders" className={isActive('/my-orders')} onClick={() => setMenuOpen(false)}>
                <FaBoxOpen /> {isAdmin ? 'All Orders' : 'My Orders'}
              </Link>

              {/* ADMIN DASHBOARD — Only for admin */}
              {isAdmin && (
                <Link to="/admin" className={isActive('/admin')} onClick={() => setMenuOpen(false)}>
                  <FaTachometerAlt /> Dashboard
                </Link>
              )}

              <div className="nav-user">
                <span className="nav-user-name">
                  {isAdmin ? (
                    <FaShieldAlt style={{ color: '#f59e0b' }} />
                  ) : (
                    <FaUser />
                  )}
                  {' '}{user.name}
                </span>
                <button className="btn btn-sm btn-outline" onClick={handleLogout}>
                  <FaSignOutAlt /> Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-sm btn-outline" onClick={() => setMenuOpen(false)}>
                Login
              </Link>
              <Link to="/register" className="btn btn-sm btn-primary" onClick={() => setMenuOpen(false)}>
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;