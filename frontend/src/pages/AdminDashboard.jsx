import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { DollarSign, ShoppingBag, Package, Users, Plus, Trash2, Edit2, ChevronRight, X, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { safeFetch } from '../utils/api';
import ProductImage from '../components/ProductImage';
import { formatINR } from '../utils/currency';

const AdminDashboard = () => {
  const { userInfo } = useAuth();
  const navigate = useNavigate();

  // Active tab state: 'stats' | 'products' | 'orders'
  const [activeTab, setActiveTab] = useState('stats');

  // Master lists
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);

  // Loaders
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Product modal/form states
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('create'); // 'create' | 'edit'
  const [selectedProductId, setSelectedProductId] = useState(null);
  
  // Product form fields
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('');
  const [image, setImage] = useState('');
  const [countInStock, setCountInStock] = useState('');
  const [description, setDescription] = useState('');

  // Protect Admin route
  useEffect(() => {
    if (!userInfo || !userInfo.isAdmin) {
      navigate('/login');
    }
  }, [userInfo, navigate]);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch Products
      const prodData = await safeFetch('/api/products');

      // Fetch Orders
      const orderData = await safeFetch('/api/orders', {
        headers: { Authorization: `Bearer ${userInfo.token}` },
      });

      // Fetch Users
      const userData = await safeFetch('/api/users', {
        headers: { Authorization: `Bearer ${userInfo.token}` },
      });

      setProducts(prodData);
      setOrders(orderData);
      setUsers(userData);
      setLoading(false);
    } catch (err) {
      setError(err.message || 'Failed to fetch dashboard data');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userInfo && userInfo.isAdmin) {
      fetchData();
    }
  }, [userInfo]);

  const handleOpenCreateModal = () => {
    setModalType('create');
    setSelectedProductId(null);
    setName('');
    setPrice('');
    setBrand('');
    setCategory('Electronics');
    setImage('/images/headphones.png'); // Default seed fallback image
    setCountInStock('10');
    setDescription('');
    setShowModal(true);
  };

  const handleOpenEditModal = (product) => {
    setModalType('edit');
    setSelectedProductId(product._id);
    setName(product.name);
    setPrice(product.price.toString());
    setBrand(product.brand);
    setCategory(product.category);
    setImage(product.image);
    setCountInStock(product.countInStock.toString());
    setDescription(product.description);
    setShowModal(true);
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await safeFetch(`/api/products/${id}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
        });

        // Refresh lists
        fetchData();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  const handleProductFormSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name,
      price: Number(price),
      brand,
      category,
      image,
      countInStock: Number(countInStock),
      description,
    };

    try {
      if (modalType === 'create') {
        await safeFetch('/api/products', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userInfo.token}`,
          },
          body: JSON.stringify(payload),
        });
      } else {
        await safeFetch(`/api/products/${selectedProductId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${userInfo.token}`,
          },
          body: JSON.stringify(payload),
        });
      }

      setShowModal(false);
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  // Compute stats
  const totalRevenue = orders
    .filter((order) => order.isPaid)
    .reduce((acc, order) => acc + order.totalPrice, 0);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <h1 className="section-title" style={{ margin: 0 }}>Admin Control Panel</h1>
        
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button 
            className={`btn ${activeTab === 'stats' ? 'btn-primary' : 'btn-secondary'}`} 
            onClick={() => setActiveTab('stats')}
          >
            Overview
          </button>
          <button 
            className={`btn ${activeTab === 'products' ? 'btn-primary' : 'btn-secondary'}`} 
            onClick={() => setActiveTab('products')}
          >
            Products
          </button>
          <button 
            className={`btn ${activeTab === 'orders' ? 'btn-primary' : 'btn-secondary'}`} 
            onClick={() => setActiveTab('orders')}
          >
            Orders
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="alert alert-info">Loading admin records...</div>
      ) : (
        <div>
          {/* Tab 1: Stats Overview */}
          {activeTab === 'stats' && (
            <div>
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon-wrapper" style={{ color: 'var(--accent)', background: 'rgba(16, 185, 129, 0.1)' }}>
                    <DollarSign size={24} />
                  </div>
                  <div>
                    <div className="stat-label">Total Revenue</div>
                    <div className="stat-value">{formatINR(totalRevenue)}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon-wrapper">
                    <ShoppingBag size={24} />
                  </div>
                  <div>
                    <div className="stat-label">Total Orders</div>
                    <div className="stat-value">{orders.length}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon-wrapper" style={{ color: 'var(--warning)', background: 'rgba(245, 158, 11, 0.1)' }}>
                    <Package size={24} />
                  </div>
                  <div>
                    <div className="stat-label">Active Products</div>
                    <div className="stat-value">{products.length}</div>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-icon-wrapper" style={{ color: '#a5b4fc', background: 'rgba(165, 180, 252, 0.1)' }}>
                    <Users size={24} />
                  </div>
                  <div>
                    <div className="stat-label">Registered Users</div>
                    <div className="stat-value">{users.length}</div>
                  </div>
                </div>
              </div>

              {/* Recent Orders log widget */}
              <div className="glass-card" style={{ padding: '2rem' }}>
                <h3 className="section-title" style={{ fontSize: '1.25rem', marginBottom: '1.25rem' }}>
                  Recent Transactions
                </h3>
                
                {orders.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>No orders placed yet.</p>
                ) : (
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>User</th>
                        <th>Date</th>
                        <th>Total</th>
                        <th>Paid</th>
                        <th>Delivered</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 5).map((order) => (
                        <tr key={order._id}>
                          <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{order._id}</td>
                          <td>{order.user ? order.user.name : 'Unknown User'}</td>
                          <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                          <td style={{ fontWeight: '700' }}>{formatINR(order.totalPrice)}</td>
                          <td>
                            {order.isPaid ? (
                              <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>Paid</span>
                            ) : (
                              <span style={{ color: 'var(--danger)', fontWeight: 'bold' }}>No</span>
                            )}
                          </td>
                          <td>
                            {order.isDelivered ? (
                              <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>Yes</span>
                            ) : (
                              <span style={{ color: 'var(--text-muted)' }}>Processing</span>
                            )}
                          </td>
                          <td>
                            <Link to={`/order/${order._id}`} className="btn btn-secondary btn-sm" style={{ padding: '0.25rem 0.5rem' }}>
                              Details
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* Tab 2: Products List Panel */}
          {activeTab === 'products' && (
            <div className="glass-card" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h3 className="section-title" style={{ fontSize: '1.25rem', margin: 0 }}>
                  Manage Products
                </h3>
                <button className="btn btn-primary btn-sm" onClick={handleOpenCreateModal}>
                  <Plus size={16} /> Create Product
                </button>
              </div>

              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Product Image</th>
                    <th>Name</th>
                    <th>Price</th>
                    <th>Category</th>
                    <th>Brand</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product._id}>
                      <td>
                        <ProductImage src={product.image} alt={product.name} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '6px' }} category={product.category} />
                      </td>
                      <td>{product.name}</td>
                      <td style={{ fontWeight: '700' }}>{formatINR(product.price)}</td>
                      <td>{product.category}</td>
                      <td>{product.brand}</td>
                      <td>
                        <span className={`badge-stock ${product.countInStock > 0 ? 'stock-in' : 'stock-out'}`}>
                          {product.countInStock}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button className="btn-icon" onClick={() => handleOpenEditModal(product)} title="Edit Product">
                            <Edit2 size={14} />
                          </button>
                          <button 
                            className="btn-icon" 
                            style={{ color: 'var(--danger)', borderColor: 'rgba(239,68,68,0.1)' }}
                            onClick={() => handleDeleteProduct(product._id)}
                            title="Delete Product"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Tab 3: Orders List Panel */}
          {activeTab === 'orders' && (
            <div className="glass-card" style={{ padding: '2rem' }}>
              <h3 className="section-title" style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>
                All Store Orders
              </h3>

              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Total</th>
                    <th>Paid</th>
                    <th>Delivered</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order._id}>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{order._id}</td>
                      <td>{order.user ? order.user.name : 'Unknown User'}</td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td style={{ fontWeight: '700' }}>{formatINR(order.totalPrice)}</td>
                      <td>
                        {order.isPaid ? (
                          <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>Paid</span>
                        ) : (
                          <span style={{ color: 'var(--danger)', fontWeight: 'bold' }}>No</span>
                        )}
                      </td>
                      <td>
                        {order.isDelivered ? (
                          <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>Yes</span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>Processing</span>
                        )}
                      </td>
                      <td>
                        <Link to={`/order/${order._id}`} className="btn btn-secondary btn-sm" style={{ padding: '0.25rem 0.5rem' }}>
                          Manage
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Product Creation/Modification Modal */}
      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1100,
        }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '600px', padding: '2rem', position: 'relative', overflowY: 'auto', maxHeight: '90vh' }}>
            <button 
              style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', cursor: 'pointer' }}
              onClick={() => setShowModal(false)}
            >
              <X size={20} />
            </button>

            <h2 className="section-title" style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>
              {modalType === 'create' ? 'Create Product' : 'Edit Product'}
            </h2>

            <form onSubmit={handleProductFormSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Product Name</label>
                  <input type="text" className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Price ($)</label>
                  <input type="number" step="0.01" className="form-control" value={price} onChange={(e) => setPrice(e.target.value)} required />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Brand</label>
                  <input type="text" className="form-control" value={brand} onChange={(e) => setBrand(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-control" value={category} onChange={(e) => setCategory(e.target.value)} required>
                    <option value="Electronics">Electronics</option>
                    <option value="Apparel">Apparel</option>
                    <option value="Home Decor">Home Decor</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Image Path</label>
                  <input type="text" className="form-control" value={image} onChange={(e) => setImage(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Stock Quantity</label>
                  <input type="number" className="form-control" value={countInStock} onChange={(e) => setCountInStock(e.target.value)} required />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea rows="4" className="form-control" value={description} onChange={(e) => setDescription(e.target.value)} required style={{ resize: 'vertical' }} />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)} style={{ flexBasis: '30%' }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flexGrow: 1 }}>
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
