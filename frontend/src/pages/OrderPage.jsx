import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShieldCheck, Truck, CreditCard, ShoppingBag, ArrowLeft, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { safeFetch } from '../utils/api';
import ProductImage from '../components/ProductImage';
import { formatINR } from '../utils/currency';

const OrderPage = () => {
  const { id } = useParams();
  const { userInfo } = useAuth();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await safeFetch(`/api/orders/${id}`, {
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
        });

        setOrder(data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id, userInfo.token]);

  const deliverHandler = async () => {
    setActionLoading(true);
    try {
      const data = await safeFetch(`/api/orders/${id}/deliver`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      });

      setOrder(data);
      setActionLoading(false);
    } catch (err) {
      alert(err.message);
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem' }}>
        <Loader2 className="spinner" size={40} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 1rem' }} />
        <p>Loading order details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Link to="/" className="btn btn-secondary btn-sm" style={{ marginBottom: '2rem' }}>
          <ArrowLeft size={16} /> Back to Shop
        </Link>
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 'bold' }}>
            Receipt / Order Tracking
          </span>
          <h1 className="section-title" style={{ margin: 0, fontSize: '1.75rem' }}>
            Order ID: {order._id}
          </h1>
        </div>
        <Link to="/profile" className="btn btn-secondary btn-sm">
          <ArrowLeft size={16} /> Order History
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2.5rem' }}>
        {/* Left: Info columns */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Shipping */}
          <div className="glass-card" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Truck size={20} style={{ color: 'var(--primary)' }} />
              <span>Shipping Information</span>
            </h3>
            
            <div style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>
              <p><strong>Customer Name:</strong> {order.user.name}</p>
              <p><strong>Customer Email:</strong> {order.user.email}</p>
              <p style={{ marginTop: '0.5rem' }}>
                <strong>Address:</strong><br />
                {order.shippingAddress.address}, {order.shippingAddress.city}<br />
                {order.shippingAddress.postalCode}, {order.shippingAddress.country}
              </p>
            </div>

            {/* Delivery Alert State */}
            <div style={{ marginTop: '1.25rem' }}>
              {order.isDelivered ? (
                <div className="alert alert-success" style={{ margin: 0 }}>
                  Shipped & Delivered on {new Date(order.deliveredAt).toLocaleString()}
                </div>
              ) : (
                <div className="alert alert-info" style={{ margin: 0 }}>
                  Order is currently processing. Shipping carrier assignment pending.
                </div>
              )}
            </div>
          </div>

          {/* Payment */}
          <div className="glass-card" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CreditCard size={20} style={{ color: 'var(--primary)' }} />
              <span>Payment Details</span>
            </h3>

            <p style={{ fontSize: '0.95rem', marginBottom: '1rem' }}>
              <strong>Method:</strong> {order.paymentMethod === 'CreditCard' ? 'Credit/Debit Card' : 'PayPal'}
            </p>

            {/* Payment Alert State */}
            {order.isPaid ? (
              <div className="alert alert-success" style={{ margin: 0 }}>
                <ShieldCheck size={18} />
                <span>Paid successfully via {order.paymentMethod} on {new Date(order.paidAt).toLocaleString()}</span>
              </div>
            ) : (
              <div className="alert alert-danger" style={{ margin: 0 }}>
                Payment pending. Please complete transaction process.
              </div>
            )}
          </div>

          {/* Items */}
          <div className="glass-card" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: '700', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShoppingBag size={20} style={{ color: 'var(--primary)' }} />
              <span>Cart Items</span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {order.orderItems.map((item) => (
                <div key={item._id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '0.75rem' }}>
                  <ProductImage src={item.image} alt={item.name} style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: '8px' }} category={item.category} />
                  <div style={{ flexGrow: 1 }}>
                    <h4 style={{ fontSize: '0.9rem', fontWeight: '600' }}>{item.name}</h4>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {item.qty} x {formatINR(item.price)}
                    </span>
                  </div>
                  <span style={{ fontWeight: '700' }}>{formatINR(item.qty * item.price)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Calculations */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div className="summary-card glass-card" style={{ padding: '2rem', width: '100%' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.25rem' }}>
              Total Billing
            </h3>

            <div className="summary-row">
              <span>Items Total</span>
              <span>{formatINR(order.itemsPrice)}</span>
            </div>

            {order.discount > 0 && (
              <div className="summary-row" style={{ color: 'var(--accent)' }}>
                <span>Discount (10%)</span>
                <span>-{formatINR(order.discount)}</span>
              </div>
            )}
            
            <div className="summary-row">
              <span>Shipping cost</span>
              <span>{order.shippingPrice === 0 ? 'Free' : formatINR(order.shippingPrice)}</span>
            </div>
            
            <div className="summary-row">
              <span>GST (15%)</span>
              <span>{formatINR(order.taxPrice)}</span>
            </div>
            
            <div className="summary-row" style={{ borderBottom: 'none', fontWeight: '700', fontSize: '1.2rem', paddingTop: '1rem' }}>
              <span>Grand Total</span>
              <span style={{ color: 'var(--accent)' }}>{formatINR(order.totalPrice)}</span>
            </div>

            {/* Admin-only delivery trigger */}
            {userInfo && userInfo.isAdmin && order.isPaid && !order.isDelivered && (
              <button
                className="btn btn-primary btn-block"
                style={{ marginTop: '1.5rem', background: 'var(--accent)' }}
                onClick={deliverHandler}
                disabled={actionLoading}
              >
                {actionLoading ? 'Updating...' : 'Mark as Shipped / Delivered'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderPage;
