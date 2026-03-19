import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaTruck, FaShieldAlt, FaHeadset, FaUndo,FaLaptop, FaTshirt, FaBook, FaHome } from 'react-icons/fa';
import API from '../api';
import ProductCard from '../components/ProductCard';

const categories = [
  { name: 'Electronics', icon: <FaLaptop /> },
  { name: 'Clothing', icon: <FaTshirt /> },
  { name: 'Books', icon: <FaBook /> },
  { name: 'Home & Kitchen', icon: <FaHome /> }
];
const Home = () => {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data } = await API.get('/products?sort=rating&limit=4');
        setFeatured(data.products);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchFeatured();
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="container">
          <h1>Welcome to ShopHub</h1>
          <p>Discover amazing products at unbeatable prices. From electronics to fashion, we've got everything you need.</p>
          <Link to="/products" className="btn btn-secondary" style={{ background: 'white', color: '#4f46e5', fontWeight: 700 }}>
            Shop Now →
          </Link>
        </div>
      </section>

      {/* Categories */}
      <section className="section">
        <div className="container">
          <h2 className="section-title">Shop by <span>Category</span></h2>
          <div className="categories-grid">
            {categories.map(cat => (
              <div
                key={cat.name}
                className="category-card"
                onClick={() => navigate(`/products?category=${cat.name}`)}
              >
                <div className="category-card-icon">{cat.icon}</div>
                <div className="category-card-name">{cat.name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="section" style={{ background: 'var(--white)' }}>
        <div className="container">
          <h2 className="section-title">Featured <span>Products</span></h2>
          {loading ? (
            <div className="loading"><div className="spinner"></div>Loading...</div>
          ) : (
            <div className="product-grid">
              {featured.map(product => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
          <div style={{ textAlign: 'center', marginTop: '40px' }}>
            <Link to="/products" className="btn btn-primary">View All Products</Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section">
        <div className="container">
          <h2 className="section-title">Why Choose <span>ShopHub</span></h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon"><FaTruck /></div>
              <h3>Free Shipping</h3>
              <p>Free shipping on orders over $100</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"><FaShieldAlt /></div>
              <h3>Secure Payment</h3>
              <p>100% secure payment processing</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"><FaHeadset /></div>
              <h3>24/7 Support</h3>
              <p>Round the clock customer support</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon"><FaUndo /></div>
              <h3>Easy Returns</h3>
              <p>30-day hassle-free return policy</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;