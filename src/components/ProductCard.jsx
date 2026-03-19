import React from 'react';
import { Link } from 'react-router-dom';
import { FaStar, FaShoppingCart, FaEye } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { user } = useAuth();

  const isAdmin = user?.isAdmin;

  const handleAddToCart = (e) => {
    e.preventDefault();

    // Block admin from adding to cart
    if (isAdmin) {
      toast.error('Admin accounts cannot purchase products. Please login as a customer.');
      return;
    }

    if (product.countInStock === 0) {
      toast.error('Out of stock!');
      return;
    }
    addToCart(product, 1);
    toast.success(`${product.name} added to cart!`);
  };

  const renderStars = (rating) => {
    return [...Array(5)].map((_, i) => (
      <FaStar key={i} color={i < Math.round(rating) ? '#f59e0b' : '#e2e8f0'} size={14} />
    ));
  };

  return (
    <Link to={`/products/${product._id}`} className="product-card">
      <img src={product.image} alt={product.name} className="product-card-image" />
      <div className="product-card-body">
        <span className="product-card-category">{product.category}</span>
        <h3 className="product-card-name">{product.name}</h3>
        <div className="product-card-rating">
          <div className="stars">{renderStars(product.rating)}</div>
          <span>({product.numReviews})</span>
        </div>
        <div className="product-card-footer">
          <span className="product-card-price">${product.price.toFixed(2)}</span>

          {/* Show different button for admin vs customer */}
          {isAdmin ? (
            <span className="btn btn-sm btn-outline" onClick={(e) => e.preventDefault()}>
              <FaEye /> View
            </span>
          ) : (
            <button className="btn btn-sm btn-primary" onClick={handleAddToCart}>
              <FaShoppingCart /> Add
            </button>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;