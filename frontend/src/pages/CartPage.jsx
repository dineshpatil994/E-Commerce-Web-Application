import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, Plus, Minus, CreditCard, Tag, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import ProductImage from '../components/ProductImage';
import { formatINR } from '../utils/currency';

const CartPage = () => {
  const { cartItems, prices, couponCode, addToCart, removeFromCart, applyCoupon, removeCoupon } = useCart();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');

  const handleQtyChange = (item, type) => {
    if (type === 'inc') {
      if (item.qty < item.countInStock) {
        addToCart(item, item.qty + 1);
      }
    } else {
      if (item.qty > 1) {
        addToCart(item, item.qty - 1);
      }
    }
  };

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    setCouponError('');
    if (!couponInput.trim()) return;

    const success = applyCoupon(couponInput.trim());
    if (success) {
      setCouponInput('');
    } else {
      setCouponError('Invalid coupon code');
    }
  };

  const checkoutHandler = () => {
    navigate('/login?redirect=/checkout');
  };

  return (
    <div>
      <h1 className="section-title">Shopping Cart</h1>

      {cartItems.length === 0 ? (
        <div style={{ padding: '2rem 0' }}>
          <div className="alert alert-info">
            Your cart is currently empty.
          </div>
          <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            <ArrowLeft size={16} /> Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="cart-grid">
          {/* Items list */}
          <div className="cart-items-list">
            {cartItems.map((item) => (
              <div key={item._id} className="cart-item-row">
                <div className="cart-item-img-box">
                  <ProductImage 
                    src={item.image} 
                    alt={item.name} 
                    className="cart-item-img" 
                    category={item.category} 
                  />
                </div>
                
                <div className="cart-item-info">
                  <Link to={`/product/${item._id}`}>
                    <h3 className="cart-item-title">{item.name}</h3>
                  </Link>
                  <span className="cart-item-price">{formatINR(item.price)}</span>
                </div>

                {/* Quantity modifier */}
                <div className="qty-selector">
                  <button className="qty-btn" onClick={() => handleQtyChange(item, 'dec')}>
                    <Minus size={12} />
                  </button>
                  <span className="qty-value" style={{ minWidth: '24px' }}>{item.qty}</span>
                  <button className="qty-btn" onClick={() => handleQtyChange(item, 'inc')}>
                    <Plus size={12} />
                  </button>
                </div>

                {/* Remove button */}
                <button
                  className="btn-icon"
                  style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.2)' }}
                  onClick={() => removeFromCart(item._id)}
                  title="Remove Item"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}

            <Link to="/" className="btn btn-secondary btn-sm" style={{ width: 'fit-content', marginTop: '1rem' }}>
              <ArrowLeft size={14} /> Continue Shopping
            </Link>
          </div>

          {/* Checkout summary */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="summary-card glass-card">
              <h2 className="section-title" style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>
                Order Summary
              </h2>

              <div className="summary-row">
                <span>Items ({cartItems.reduce((acc, item) => acc + item.qty, 0)})</span>
                <span>{formatINR(prices.itemsPrice)}</span>
              </div>

              {prices.discount > 0 && (
                <div className="summary-row" style={{ color: 'var(--accent)' }}>
                  <span>Discount (10%)</span>
                  <span>-{formatINR(prices.discount)}</span>
                </div>
              )}
              
              <div className="summary-row">
                <span>Shipping</span>
                <span>{prices.shippingPrice === 0 ? 'Free' : formatINR(prices.shippingPrice)}</span>
              </div>
              
              <div className="summary-row">
                <span>GST (15%)</span>
                <span>{formatINR(prices.taxPrice)}</span>
              </div>
              
              <div className="summary-row">
                <span>Total Price</span>
                <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{formatINR(prices.totalPrice)}</span>
              </div>

              <button
                onClick={checkoutHandler}
                className="btn btn-primary btn-block"
                style={{ marginTop: '1.5rem' }}
              >
                <CreditCard size={18} />
                <span>Proceed to Checkout</span>
              </button>
            </div>

            {/* Coupon Code Card */}
            <div className="glass-card" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Tag size={16} />
                <span>Promo Coupon</span>
              </h3>

              {couponCode ? (
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  background: 'rgba(16, 185, 129, 0.1)', 
                  border: '1px dashed var(--accent)',
                  padding: '0.75rem 1rem', 
                  borderRadius: '10px',
                  color: 'var(--accent)',
                  fontWeight: '600',
                  fontSize: '0.9rem'
                }}>
                  <span>Code {couponCode} Applied! (10% Off)</span>
                  <button onClick={removeCoupon} style={{ color: 'var(--danger)', cursor: 'pointer' }} title="Remove Coupon">
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    placeholder="Enter code (e.g. AURA10)"
                    className="form-control"
                    style={{ flexGrow: 1, padding: '0.5rem 0.75rem' }}
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                  />
                  <button type="submit" className="btn btn-secondary btn-sm" style={{ padding: '0.5rem 1rem' }}>
                    Apply
                  </button>
                </form>
              )}
              {couponError && (
                <p style={{ color: 'var(--danger)', fontSize: '0.8rem', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <span>{couponError}</span>
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
