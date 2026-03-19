import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const CustomerRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>Loading...
      </div>
    );
  }

  // Not logged in — redirect to login
  if (!user) return <Navigate to="/login" />;

  // Admin — redirect to admin dashboard
  if (user.isAdmin) return <Navigate to="/admin" />;

  // Normal customer — allow access
  return children;
};

export default CustomerRoute;