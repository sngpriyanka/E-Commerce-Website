import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

const getCartKey = (user) => {
  return user ? `cart_${user._id}` : 'cart_guest';
};

const loadCart = (user) => {
  try {
    const key = getCartKey(user);
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const saveCart = (user, items) => {
  const key = getCartKey(user);
  localStorage.setItem(key, JSON.stringify(items));
};

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [initialized, setInitialized] = useState(false);

  // Load cart when user changes (login/logout/switch user)
  useEffect(() => {
    const userCart = loadCart(user);

    // If user just logged in, merge guest cart into user cart
    if (user && !initialized) {
      const guestCart = loadCart(null);
      if (guestCart.length > 0) {
        const mergedCart = [...userCart];
        guestCart.forEach(guestItem => {
          const existing = mergedCart.find(item => item._id === guestItem._id);
          if (existing) {
            existing.quantity = Math.min(
              existing.quantity + guestItem.quantity,
              guestItem.countInStock || 99
            );
          } else {
            mergedCart.push(guestItem);
          }
        });
        setCartItems(mergedCart);
        saveCart(user, mergedCart);
        // Clear guest cart after merge
        localStorage.removeItem('cart_guest');
      } else {
        setCartItems(userCart);
      }
    } else {
      setCartItems(userCart);
    }

    setInitialized(true);
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  // Save cart whenever it changes
  useEffect(() => {
    if (initialized) {
      saveCart(user, cartItems);
    }
  }, [cartItems, user, initialized]);

  const addToCart = useCallback((product, quantity = 1) => {
    setCartItems(prev => {
      const existing = prev.find(item => item._id === product._id);
      if (existing) {
        return prev.map(item =>
          item._id === product._id
            ? { ...item, quantity: Math.min(item.quantity + quantity, product.countInStock) }
            : item
        );
      }
      return [...prev, {
        _id: product._id,
        name: product.name,
        price: product.price,
        image: product.image,
        countInStock: product.countInStock,
        quantity
      }];
    });
  }, []);

  const removeFromCart = useCallback((productId) => {
    setCartItems(prev => prev.filter(item => item._id !== productId));
  }, []);

  const updateQuantity = useCallback((productId, quantity) => {
    if (quantity < 1) {
      setCartItems(prev => prev.filter(item => item._id !== productId));
      return;
    }
    setCartItems(prev =>
      prev.map(item =>
        item._id === productId ? { ...item, quantity } : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal > 100 ? 0 : (subtotal === 0 ? 0 : 10);
  const tax = Number((subtotal * 0.08).toFixed(2));
  const total = Number((subtotal + shipping + tax).toFixed(2));

  return (
    <CartContext.Provider value={{
      cartItems, addToCart, removeFromCart, updateQuantity,
      clearCart, cartCount, subtotal, shipping, tax, total
    }}>
      {children}
    </CartContext.Provider>
  );
};