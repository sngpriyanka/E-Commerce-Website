import React from "react";
import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="footer">
    <div className="container">
      <div className="footer-grid">
        <div className="footer-section">
          <h3>🛍️ ShopHub</h3>
          <p>
            Your one-stop destination for quality products at great prices. Shop
            with confidence.
          </p>
        </div>
        <div className="footer-section">
          <h3>Quick Links</h3>
          <ul>
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/products">Products</Link>
            </li>
            <li>
              <Link to="/cart">Cart</Link>
            </li>
            <li>
              <Link to="/my-orders">My Orders</Link>
            </li>
          </ul>
        </div>
        <div className="footer-section">
          <h3>Categories</h3>
          <ul>
            <li>
              <Link to="/products?category=Electronics">Electronics</Link>
            </li>
            <li>
              <Link to="/products?category=Clothing">Clothing</Link>
            </li>
            <li>
              <Link to="/products?category=Books">Books</Link>
            </li>
            <li>
              <Link to="/products?category=Home & Kitchen">Home & Kitchen</Link>
            </li>
          </ul>
        </div>
        <div className="footer-section">
          <h3>Contact</h3>
          <ul>
            <li>
              <i className="fa-solid fa-envelope"></i> support@shophub.com
            </li>
            <li>
              <i className="fa-solid fa-phone"></i> +1 (555) 123-4567
            </li>
            <li>
              <i className="fa-solid fa-location-dot"></i> 123 Commerce St, NY
            </li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} ShopHub. All rights reserved.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
