import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { FaStar, FaShoppingCart, FaArrowLeft, FaEdit, FaTrash, FaShieldAlt } from 'react-icons/fa';
import API from '../api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { addToCart } = useCart();
  const { user } = useAuth();

  const isAdmin = user?.isAdmin;

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await API.get(`/products/${id}`);
        setProduct(data);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (isAdmin) {
      toast.error('Admin accounts cannot purchase products. Please login as a customer.');
      return;
    }
    addToCart(product, quantity);
    toast.success(`${product.name} added to cart!`);
  };

  const handleDeleteProduct = async () => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await API.delete(`/products/${id}`);
      toast.success('Product deleted!');
      navigate('/products');
    } catch (error) {
      toast.error('Failed to delete product');
    }
  };

  const renderStars = (rating) => {
    return [...Array(5)].map((_, i) => (
      <FaStar key={i} color={i < Math.round(rating) ? '#f59e0b' : '#e2e8f0'} size={18} />
    ));
  };

  if (loading) return <div className="loading"><div className="spinner"></div>Loading...</div>;
  if (!product) return <div className="error-msg">Product not found</div>;

  return (
    <div className="product-detail">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
          <Link to="/products" className="btn btn-outline btn-sm">
            <FaArrowLeft /> Back to Products
          </Link>

          {/* Admin Quick Actions */}
          {isAdmin && (
            <div style={{ display: 'flex', gap: '8px' }}>
              <Link to="/admin" className="btn btn-sm btn-outline">
                <FaEdit /> Edit in Dashboard
              </Link>
              <button className="btn btn-sm btn-danger" onClick={handleDeleteProduct}>
                <FaTrash /> Delete
              </button>
            </div>
          )}
        </div>

        <div className="product-detail-grid">
          <img src={product.image} alt={product.name} className="product-detail-image" />

          <div className="product-detail-info">
            <span className="product-detail-category">{product.category}</span>
            <h1 className="product-detail-name">{product.name}</h1>

            <div className="product-detail-rating">
              <div className="stars">{renderStars(product.rating)}</div>
              <span style={{ color: 'var(--text-light)' }}>
                {product.rating} ({product.numReviews} reviews)
              </span>
            </div>

            <div className="product-detail-price">${product.price.toFixed(2)}</div>

            <p className="product-detail-desc">{product.description}</p>

            <div className="product-detail-meta">
              <span><strong>Brand:</strong> {product.brand}</span>
              <span>
                <strong>Availability:</strong>{' '}
                {product.countInStock > 0 ? (
                  <span className="in-stock">In Stock ({product.countInStock} available)</span>
                ) : (
                  <span className="out-of-stock">Out of Stock</span>
                )}
              </span>
            </div>

            {/* ADMIN VIEW — Show management info instead of cart */}
            {isAdmin ? (
              <div style={{
                background: '#fef3c7', border: '1px solid #fde68a',
                borderRadius: 'var(--radius)', padding: '20px',
                marginTop: '16px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <FaShieldAlt color="#92400e" />
                  <h3 style={{ color: '#92400e', margin: 0, fontSize: '1rem' }}>
                    Admin View
                  </h3>
                </div>
                <p style={{ color: '#92400e', fontSize: '0.9rem', marginBottom: '8px' }}>
                  You are logged in as admin. Admin accounts cannot add products to cart or make purchases.
                </p>
                <p style={{ color: '#92400e', fontSize: '0.9rem', marginBottom: '16px' }}>
                  To test purchasing, please login as a customer account.
                </p>
                <div style={{
                  background: 'white', padding: '12px', borderRadius: 'var(--radius)',
                  fontSize: '0.85rem'
                }}>
                  <strong>Product Stats:</strong>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '8px' }}>
                    <span>📦 Stock: <strong>{product.countInStock}</strong></span>
                    <span>⭐ Rating: <strong>{product.rating}</strong></span>
                    <span>📝 Reviews: <strong>{product.numReviews}</strong></span>
                    <span>💰 Price: <strong>${product.price.toFixed(2)}</strong></span>
                  </div>
                </div>
              </div>
            ) : (
              /* CUSTOMER VIEW — Show quantity selector and add to cart */
              product.countInStock > 0 && (
                <>
                  <div className="quantity-selector">
                    <label>Quantity:</label>
                    <div className="qty-controls">
                      <button onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
                      <span>{quantity}</span>
                      <button onClick={() => setQuantity(q => Math.min(product.countInStock, q + 1))}>+</button>
                    </div>
                  </div>

                  <button className="btn btn-primary" onClick={handleAddToCart}
                    style={{ fontSize: '1.05rem' }}>
                    <FaShoppingCart /> Add to Cart
                  </button>
                </>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;