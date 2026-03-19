import React, { useEffect, useState } from 'react';
import { FaBox, FaShoppingCart, FaUsers, FaDollarSign, FaEdit, FaTrash, FaPlus } from 'react-icons/fa';
import API from '../api';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('products');
  const [stats, setStats] = useState({});
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm] = useState({
    name: '', description: '', price: '', image: '',
    category: '', brand: '', countInStock: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, productsRes, ordersRes] = await Promise.all([
        API.get('/orders/admin/stats'),
        API.get('/products?limit=100'),
        API.get('/orders/admin/all')
      ]);
      setStats(statsRes.data);
      setProducts(productsRes.data.products);
      setOrders(ordersRes.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const openCreateModal = () => {
    setEditProduct(null);
    setForm({ name: '', description: '', price: '', image: '', category: '', brand: '', countInStock: '' });
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditProduct(product);
    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      image: product.image,
      category: product.category,
      brand: product.brand,
      countInStock: product.countInStock
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, price: Number(form.price), countInStock: Number(form.countInStock) };
      if (editProduct) {
        await API.put(`/products/${editProduct._id}`, payload);
        toast.success('Product updated!');
      } else {
        await API.post('/products', payload);
        toast.success('Product created!');
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await API.delete(`/products/${id}`);
      toast.success('Product deleted!');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete product');
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await API.put(`/orders/${orderId}/status`, { status });
      toast.success('Order status updated!');
      fetchData();
    } catch (error) {
      toast.error('Failed to update order');
    }
  };

  const statusClass = (status) => `status-badge status-${status.toLowerCase()}`;

  if (loading) return <div className="loading"><div className="spinner"></div>Loading dashboard...</div>;

  return (
    <div className="admin-page">
      <div className="container">
        <h1>Admin Dashboard</h1>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue"><FaBox /></div>
            <div className="stat-info">
              <h3>{stats.totalProducts || 0}</h3>
              <p>Total Products</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green"><FaShoppingCart /></div>
            <div className="stat-info">
              <h3>{stats.totalOrders || 0}</h3>
              <p>Total Orders</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon purple"><FaUsers /></div>
            <div className="stat-info">
              <h3>{stats.totalUsers || 0}</h3>
              <p>Total Users</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon orange"><FaDollarSign /></div>
            <div className="stat-info">
              <h3>${(stats.totalRevenue || 0).toFixed(2)}</h3>
              <p>Total Revenue</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="admin-tabs">
          <button className={`admin-tab ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}>Products ({products.length})</button>
          <button className={`admin-tab ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}>Orders ({orders.length})</button>
        </div>

        {/* Products Tab */}
        {activeTab === 'products' && (
          <>
            <div className="admin-section-header">
              <h2>Manage Products</h2>
              <button className="btn btn-primary" onClick={openCreateModal}>
                <FaPlus /> Add Product
              </button>
            </div>

            <div className="orders-table-wrapper">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(product => (
                    <tr key={product._id}>
                      <td>
                        <img src={product.image} alt={product.name}
                          style={{ width: 50, height: 50, objectFit: 'cover', borderRadius: 6 }} />
                      </td>
                      <td><strong>{product.name}</strong></td>
                      <td>{product.category}</td>
                      <td>${product.price.toFixed(2)}</td>
                      <td>
                        <span style={{ color: product.countInStock > 0 ? 'var(--success)' : 'var(--danger)' }}>
                          {product.countInStock}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button className="btn btn-sm btn-outline" onClick={() => openEditModal(product)}>
                            <FaEdit />
                          </button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(product._id)}>
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <>
            <h2 style={{ marginBottom: 20 }}>Manage Orders</h2>
            <div className="orders-table-wrapper">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Update</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(order => (
                    <tr key={order._id}>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                        {order._id.slice(-8).toUpperCase()}
                      </td>
                      <td>{order.user?.name || 'N/A'}<br />
                        <small style={{ color: 'var(--text-light)' }}>{order.user?.email}</small>
                      </td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td><strong>${order.totalPrice.toFixed(2)}</strong></td>
                      <td><span className={statusClass(order.status)}>{order.status}</span></td>
                      <td>
                        <select
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                          style={{
                            padding: '6px 10px', borderRadius: 6,
                            border: '2px solid var(--border)', fontSize: '0.85rem'
                          }}
                        >
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Product Modal */}
        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <h2>{editProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Product Name</label>
                  <input type="text" name="name" value={form.name} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea name="description" value={form.description} onChange={handleChange} required />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="form-group">
                    <label>Price ($)</label>
                    <input type="number" name="price" value={form.price} onChange={handleChange}
                      step="0.01" min="0" required />
                  </div>
                  <div className="form-group">
                    <label>Stock Count</label>
                    <input type="number" name="countInStock" value={form.countInStock}
                      onChange={handleChange} min="0" required />
                  </div>
                </div>
                <div className="form-group">
                  <label>Image URL</label>
                  <input type="url" name="image" value={form.image} onChange={handleChange}
                    placeholder="https://example.com/image.jpg" required />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="form-group">
                    <label>Category</label>
                    <select name="category" value={form.category} onChange={handleChange} required>
                      <option value="">Select Category</option>
                      <option value="Electronics">Electronics</option>
                      <option value="Clothing">Clothing</option>
                      <option value="Books">Books</option>
                      <option value="Home & Kitchen">Home & Kitchen</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Brand</label>
                    <input type="text" name="brand" value={form.brand} onChange={handleChange} />
                  </div>
                </div>
                <div className="modal-actions">
                  <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">
                    {editProduct ? 'Update Product' : 'Create Product'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;