import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FaCheckCircle } from 'react-icons/fa';
import API from '../api';

const OrderSuccess = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const { data } = await API.get(`/orders/${id}`);
        setOrder(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchOrder();
  }, [id]);

  return (
    <div className="container">
      <div className="order-success">
        <div className="success-icon"><FaCheckCircle color="#22c55e" /></div>
        <h1>Order Placed Successfully!</h1>
        <p>Thank you for your purchase.</p>
        {order && (
          <>
            <p><strong>Order ID:</strong> {order._id}</p>
            <p><strong>Total:</strong> ${order.totalPrice.toFixed(2)}</p>
            <p><strong>Status:</strong> {order.status}</p>
          </>
        )}
        <div className="actions">
          <Link to="/my-orders" className="btn btn-primary">View My Orders</Link>
          <Link to="/products" className="btn btn-outline">Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;