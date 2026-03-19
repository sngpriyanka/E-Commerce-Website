import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaSearch, FaEye, FaTimes, FaBoxOpen, FaHourglassHalf, FaTruck, FaCheckCircle, FaUser, FaMapMarkerAlt, FaShoppingCart, FaBolt } from 'react-icons/fa';
import API from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const MyOrders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDetail, setShowDetail] = useState(false);

  const isAdmin = user?.isAdmin;

  useEffect(() => {
    fetchOrders();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchOrders = async () => {
    setLoading(true);
    try {
      // Admin sees ALL orders, normal user sees only their own
      const endpoint = isAdmin ? '/orders/admin/all' : '/orders/my';
      const { data } = await API.get(endpoint);
      setOrders(data);
      setFilteredOrders(data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load orders');
    }
    setLoading(false);
  };

  // Filter orders
  useEffect(() => {
    let result = [...orders];

    if (statusFilter !== 'All') {
      result = result.filter(order => order.status === statusFilter);
    }

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(order =>
        order._id.toLowerCase().includes(term) ||
        (order.user?.name && order.user.name.toLowerCase().includes(term)) ||
        (order.user?.email && order.user.email.toLowerCase().includes(term)) ||
        order.items.some(item => item.name.toLowerCase().includes(term))
      );
    }

    setFilteredOrders(result);
  }, [statusFilter, searchTerm, orders]);

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await API.put(`/orders/${orderId}/status`, { status: newStatus });
      toast.success(`Order status updated to ${newStatus}`);
      fetchOrders();
      // Update selected order if open
      if (selectedOrder && selectedOrder._id === orderId) {
        setSelectedOrder(prev => ({ ...prev, status: newStatus }));
      }
    } catch (error) {
      toast.error('Failed to update order status');
    }
  };

  const viewOrderDetail = (order) => {
    setSelectedOrder(order);
    setShowDetail(true);
  };

  const statusClass = (status) => `status-badge status-${status.toLowerCase()}`;

  // Calculate stats for admin
  const orderStats = {
    total: orders.length,
    processing: orders.filter(o => o.status === 'Processing').length,
    shipped: orders.filter(o => o.status === 'Shipped').length,
    delivered: orders.filter(o => o.status === 'Delivered').length,
    cancelled: orders.filter(o => o.status === 'Cancelled').length,
    totalRevenue: orders.reduce((sum, o) => sum + o.totalPrice, 0)
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>Loading orders...
      </div>
    );
  }

  return (
    <div className="orders-page">
      <div className="container">
        <h1>
  <FaBoxOpen style={{ marginRight: '8px' }} />
  {isAdmin ? 'All Customer Orders' : 'My Orders'}
</h1>

        {/* Admin Stats Bar */}
        {isAdmin && orders.length > 0 && (
          <div className="stats-grid" style={{ marginBottom: '30px' }}>
            <div className="stat-card">
              <div className="stat-icon blue"><FaBoxOpen /></div>
              <div className="stat-info">
                <h3>{orderStats.total}</h3>
                <p>Total Orders</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon orange"><FaHourglassHalf /></div>  
              <div className="stat-info">
                <h3>{orderStats.processing}</h3>
                <p>Processing</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon blue"><FaTruck /></div>   
              <div className="stat-info">
                <h3>{orderStats.shipped}</h3>
                <p>Shipped</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green"><FaCheckCircle /></div> 
              <div className="stat-info">
                <h3>{orderStats.delivered}</h3>
                <p>Delivered</p>
              </div>
            </div>
          </div>
        )}

        {orders.length === 0 ? (
          <div className="empty-cart">
            <FaBoxOpen size={60} color="#e2e8f0" />
            <h2>{isAdmin ? 'No orders in the system yet' : 'No orders yet'}</h2>
            <p>{isAdmin
              ? 'Orders will appear here when customers make purchases.'
              : "You haven't placed any orders yet."
            }</p>
            {!isAdmin && (
              <Link to="/products" className="btn btn-primary">Start Shopping</Link>
            )}
          </div>
        ) : (
          <>
            {/* Filters Bar */}
            <div className="products-header" style={{ marginBottom: '20px' }}>
              <div className="search-bar">
                <input
                  type="text"
                  placeholder={isAdmin
                    ? "Search by order ID, customer name, email..."
                    : "Search by order ID or product name..."
                  }
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <button type="button"><FaSearch /></button>
              </div>

              <div className="filters">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Status ({orders.length})</option>
                  <option value="Processing">Processing ({orderStats.processing})</option>
                  <option value="Shipped">Shipped ({orderStats.shipped})</option>
                  <option value="Delivered">Delivered ({orderStats.delivered})</option>
                  <option value="Cancelled">Cancelled ({orderStats.cancelled})</option>
                </select>
              </div>
            </div>

            <p style={{ color: 'var(--text-light)', marginBottom: '16px' }}>
              Showing {filteredOrders.length} of {orders.length} orders
            </p>

            {/* Orders Table */}
            <div className="orders-table-wrapper">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    {isAdmin && <th>Customer</th>}
                    <th>Date</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    {isAdmin && <th>Update Status</th>}
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map(order => (
                    <tr key={order._id}>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.8rem', fontWeight: 600 }}>
                        #{order._id.slice(-8).toUpperCase()}
                      </td>

                      {isAdmin && (
                        <td>
                          <div style={{ fontWeight: 600 }}>{order.user?.name || 'Deleted User'}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>
                            {order.user?.email || 'N/A'}
                          </div>
                        </td>
                      )}

                      <td>
                        <div>{new Date(order.createdAt).toLocaleDateString()}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-light)' }}>
                          {new Date(order.createdAt).toLocaleTimeString()}
                        </div>
                      </td>

                      <td>
                        {order.items.slice(0, 2).map(item => (
                          <div key={item._id} style={{ fontSize: '0.85rem' }}>
                            {item.name} × {item.quantity}
                          </div>
                        ))}
                        {order.items.length > 2 && (
                          <div style={{ fontSize: '0.8rem', color: 'var(--primary)' }}>
                            +{order.items.length - 2} more items
                          </div>
                        )}
                      </td>

                      <td>
                        <strong style={{ fontSize: '1.05rem' }}>
                          ${order.totalPrice.toFixed(2)}
                        </strong>
                      </td>

                      <td>
                        <span className={statusClass(order.status)}>
                          {order.status}
                        </span>
                      </td>

                      {isAdmin && (
                        <td>
                          <select
                            value={order.status}
                            onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                            style={{
                              padding: '6px 10px', borderRadius: 6,
                              border: '2px solid var(--border)', fontSize: '0.85rem',
                              cursor: 'pointer', background: 'white'
                            }}
                          >
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                      )}

                      <td>
                        <button
                          className="btn btn-sm btn-outline"
                          onClick={() => viewOrderDetail(order)}
                        >
                          <FaEye /> View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredOrders.length === 0 && (
              <div className="no-results">
                <h3>No orders match your filters</h3>
                <p>Try changing the status filter or search term.</p>
              </div>
            )}
          </>
        )}

        {/* Order Detail Modal */}
        {showDetail && selectedOrder && (
          <div className="modal-overlay" onClick={() => setShowDetail(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}
              style={{ maxWidth: '600px' }}>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ margin: 0 }}>
                  Order #{selectedOrder._id.slice(-8).toUpperCase()}
                </h2>
                <button
                  onClick={() => setShowDetail(false)}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    fontSize: '1.2rem', color: 'var(--text-light)'
                  }}
                >
                  <FaTimes />
                </button>
              </div>

              {/* Order Status */}
              <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                marginBottom: '20px', padding: '12px 16px',
                background: 'var(--bg)', borderRadius: 'var(--radius)'
              }}>
                <span style={{ fontWeight: 600 }}>Status:</span>
                <span className={statusClass(selectedOrder.status)}>
                  {selectedOrder.status}
                </span>
              </div>

              {/* Customer Info (Admin Only) */}
              {isAdmin && selectedOrder.user && (
                <div style={{
                  marginBottom: '20px', padding: '16px',
                  background: 'var(--bg)', borderRadius: 'var(--radius)'
                }}>
                  <h3 style={{ fontSize: '1rem', marginBottom: '8px', color: 'var(--text-dark)' }}>
                    <FaUser style={{ marginRight: '6px' }} /> Customer Information
                  </h3>
                  <p style={{ margin: '4px 0', fontSize: '0.9rem' }}>
                    <strong>Name:</strong> {selectedOrder.user.name}
                  </p>
                  <p style={{ margin: '4px 0', fontSize: '0.9rem' }}>
                    <strong>Email:</strong> {selectedOrder.user.email}
                  </p>
                </div>
              )}

              {/* Shipping Address */}
              <div style={{
                marginBottom: '20px', padding: '16px',
                background: 'var(--bg)', borderRadius: 'var(--radius)'
              }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '8px', color: 'var(--text-dark)' }}>
                <FaMapMarkerAlt style={{ marginRight: '6px' }} /> Shipping Address
                </h3>
                <p style={{ margin: '4px 0', fontSize: '0.9rem' }}>
                  {selectedOrder.shippingAddress.fullName}
                </p>
                <p style={{ margin: '4px 0', fontSize: '0.9rem' }}>
                  {selectedOrder.shippingAddress.address}
                </p>
                <p style={{ margin: '4px 0', fontSize: '0.9rem' }}>
                  {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.postalCode}
                </p>
                <p style={{ margin: '4px 0', fontSize: '0.9rem' }}>
                  {selectedOrder.shippingAddress.country}
                </p>
              </div>

              {/* Order Items */}
              <h3 style={{ fontSize: '1rem', marginBottom: '12px', color: 'var(--text-dark)' }}>
                 <FaShoppingCart style={{ marginRight: '6px' }} /> Order Items
              </h3>
              {selectedOrder.items.map(item => (
                <div key={item._id} style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  padding: '10px 0', borderBottom: '1px solid var(--border)'
                }}>
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{
                      width: 50, height: 50, objectFit: 'cover',
                      borderRadius: 6
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.name}</div>
                    <div style={{ color: 'var(--text-light)', fontSize: '0.85rem' }}>
                      Qty: {item.quantity} × ${item.price.toFixed(2)}
                    </div>
                  </div>
                  <div style={{ fontWeight: 600 }}>
                    ${(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}

              {/* Price Breakdown */}
              <div style={{ marginTop: '16px' }}>
                <div className="cart-summary-row">
                  <span>Subtotal</span>
                  <span>${selectedOrder.itemsPrice.toFixed(2)}</span>
                </div>
                <div className="cart-summary-row">
                  <span>Shipping</span>
                  <span>
                    {selectedOrder.shippingPrice === 0
                      ? 'Free'
                      : `$${selectedOrder.shippingPrice.toFixed(2)}`
                    }
                  </span>
                </div>
                <div className="cart-summary-row">
                  <span>Tax</span>
                  <span>${selectedOrder.taxPrice.toFixed(2)}</span>
                </div>
                <div className="cart-summary-total">
                  <span>Total</span>
                  <span>${selectedOrder.totalPrice.toFixed(2)}</span>
                </div>
              </div>

              {/* Admin: Update Status */}
              {isAdmin && (
                <div style={{
                  marginTop: '16px', padding: '16px',
                  background: '#fef3c7', borderRadius: 'var(--radius)'
                }}>
                  <h3 style={{ fontSize: '0.95rem', marginBottom: '10px', color: '#92400e' }}>
                    <FaBolt style={{ marginRight: '6px' }} /> Admin Actions
                  </h3>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {['Processing', 'Shipped', 'Delivered', 'Cancelled'].map(status => (
                      <button
                        key={status}
                        className={`btn btn-sm ${selectedOrder.status === status ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => updateOrderStatus(selectedOrder._id, status)}
                        disabled={selectedOrder.status === status}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Order Date */}
              <div style={{
                marginTop: '16px', color: 'var(--text-light)', fontSize: '0.85rem',
                textAlign: 'center'
              }}>
                Placed on {new Date(selectedOrder.createdAt).toLocaleString()}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyOrders;