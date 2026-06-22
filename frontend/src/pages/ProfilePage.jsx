import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, KeyRound, History, AlertCircle, CheckCircle, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { safeFetch } from '../utils/api';
import { formatINR } from '../utils/currency';

const ProfilePage = () => {
  const { userInfo, updateProfile } = useAuth();
  const navigate = useNavigate();

  // Profile Form States
  const [name, setName] = useState(userInfo?.name || '');
  const [email, setEmail] = useState(userInfo?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Status indicators
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Orders lists state
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState(null);

  useEffect(() => {
    if (!userInfo) {
      navigate('/login');
      return;
    }

    const fetchMyOrders = async () => {
      setOrdersLoading(true);
      setOrdersError(null);
      try {
        const data = await safeFetch('/api/orders/myorders', {
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
        });

        setOrders(data);
        setOrdersLoading(false);
      } catch (err) {
        setOrdersError(err.message);
        setOrdersLoading(false);
      }
    };

    fetchMyOrders();
  }, [userInfo, navigate]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess(false);

    if (password && password !== confirmPassword) {
      setFormError('Passwords do not match');
      return;
    }

    setUpdating(true);
    try {
      const payload = { name, email };
      if (password) {
        payload.password = password;
      }
      await updateProfile(payload);
      setFormSuccess(true);
      setPassword('');
      setConfirmPassword('');
      setUpdating(false);
    } catch (err) {
      setFormError(err.message || 'Profile update failed');
      setUpdating(false);
    }
  };

  return (
    <div>
      <h1 className="section-title">My Account</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '3rem' }}>
        {/* Profile Details Form */}
        <div>
          <div className="glass-card" style={{ padding: '2rem' }}>
            <h2 className="section-title" style={{ fontSize: '1.35rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <User size={20} style={{ color: 'var(--primary)' }} />
              <span>Update Profile</span>
            </h2>

            {formError && (
              <div className="alert alert-danger">
                <AlertCircle size={16} />
                <span>{formError}</span>
              </div>
            )}
            {formSuccess && (
              <div className="alert alert-success">
                <CheckCircle size={16} />
                <span>Profile updated successfully!</span>
              </div>
            )}

            <form onSubmit={handleProfileSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input
                    type="text"
                    className="form-control"
                    style={{ width: '100%', paddingLeft: '2.5rem' }}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                  <User size={18} style={{ position: 'absolute', left: '0.75rem', color: 'var(--text-muted)' }} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input
                    type="email"
                    className="form-control"
                    style={{ width: '100%', paddingLeft: '2.5rem' }}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  <Mail size={18} style={{ position: 'absolute', left: '0.75rem', color: 'var(--text-muted)' }} />
                </div>
              </div>

              <div className="form-group" style={{ marginTop: '1.5rem' }}>
                <label className="form-label">New Password (optional)</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input
                    type="password"
                    placeholder="Leave blank to keep same"
                    className="form-control"
                    style={{ width: '100%', paddingLeft: '2.5rem' }}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <KeyRound size={18} style={{ position: 'absolute', left: '0.75rem', color: 'var(--text-muted)' }} />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input
                    type="password"
                    placeholder="Leave blank to keep same"
                    className="form-control"
                    style={{ width: '100%', paddingLeft: '2.5rem' }}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                  <KeyRound size={18} style={{ position: 'absolute', left: '0.75rem', color: 'var(--text-muted)' }} />
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-block" disabled={updating} style={{ marginTop: '1rem' }}>
                {updating ? 'Updating...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>

        {/* Orders History List */}
        <div>
          <div className="glass-card" style={{ padding: '2rem', height: '100%' }}>
            <h2 className="section-title" style={{ fontSize: '1.35rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <History size={20} style={{ color: 'var(--primary)' }} />
              <span>Order History</span>
            </h2>

            {ordersLoading ? (
              <div className="alert alert-info">Loading your order history...</div>
            ) : ordersError ? (
              <div className="alert alert-danger">{ordersError}</div>
            ) : orders.length === 0 ? (
              <div className="alert alert-info">
                You haven't placed any orders yet.
                <Link to="/" style={{ marginLeft: '1rem', textDecoration: 'underline', fontWeight: 'bold' }}>
                  Go shopping
                </Link>
              </div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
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
                      <td style={{ fontSize: '0.8rem', fontFamily: 'monospace' }}>{order._id}</td>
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
                          <span style={{ fontSize: '0.8rem' }}>Details</span>
                          <ChevronRight size={12} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
