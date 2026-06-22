import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { MapPin, CreditCard, ShoppingBag, Truck, AlertCircle, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import CheckoutSteps from '../components/CheckoutSteps';
import { safeFetch } from '../utils/api';
import { formatINR } from '../utils/currency';

const CheckoutPage = () => {
  const { cartItems, shippingAddress, paymentMethod, prices, saveShippingAddress, savePaymentMethod, clearCart } = useCart();
  const { userInfo } = useAuth();
  const navigate = useNavigate();

  // Sub-step indicator state: 'shipping' | 'payment' | 'placeorder'
  const [step, setStep] = useState('shipping');

  // Shipping Form States
  const [address, setAddress] = useState(shippingAddress.address || '');
  const [city, setCity] = useState(shippingAddress.city || '');
  const [postalCode, setPostalCode] = useState(shippingAddress.postalCode || '');
  const [country, setCountry] = useState(shippingAddress.country || '');

  // Payment Form States
  const [paymentType, setPaymentType] = useState(paymentMethod || 'CreditCard');

  // Place Order States
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // If cart is empty, redirect to catalog
  if (cartItems.length === 0) {
    return (
      <div style={{ padding: '3rem 0', textAlign: 'center' }}>
        <div className="alert alert-info">Your cart is empty. You cannot proceed to checkout.</div>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          Go to Shop
        </Link>
      </div>
    );
  }

  // Handle shipping form submission
  const handleShippingSubmit = (e) => {
    e.preventDefault();
    if (!address || !city || !postalCode || !country) {
      setError('Please fill in all shipping details');
      return;
    }
    setError(null);
    saveShippingAddress({ address, city, postalCode, country });
    setStep('payment');
  };

  // Handle payment form submission
  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    savePaymentMethod(paymentType);
    setStep('placeorder');
  };

  // Handle place order submission
  const handlePlaceOrderSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Validate mock credit card details
    if (!cardNumber || !cardExpiry || !cardCvv) {
      setError('Please fill in your payment card credentials');
      return;
    }

    setLoading(true);

    try {
      // 1. Create order
      const orderPayload = {
        orderItems: cartItems.map((item) => ({
          name: item.name,
          qty: item.qty,
          image: item.image,
          price: item.price,
          product: item._id,
        })),
        shippingAddress: { address, city, postalCode, country },
        paymentMethod: paymentType,
        itemsPrice: prices.itemsPrice,
        taxPrice: prices.taxPrice,
        discount: prices.discount,
        shippingPrice: prices.shippingPrice,
        totalPrice: prices.totalPrice,
      };

      const orderData = await safeFetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`,
        },
        body: JSON.stringify(orderPayload),
      });

      // 2. Mock payment API call to mark order as paid instantly
      await safeFetch(`/api/orders/${orderData._id}/pay`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`,
        },
        body: JSON.stringify({
          id: 'MOCK_PAYMENT_' + Math.random().toString(36).substring(7).toUpperCase(),
          status: 'COMPLETED',
          update_time: new Date().toISOString(),
          email_address: userInfo.email,
        }),
      });

      // 3. Clear cart context and redirect
      clearCart();
      setLoading(false);
      navigate(`/order/${orderData._id}`);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Visual checkout stepper indicator */}
      <CheckoutSteps
        step1={true}
        step2={step === 'shipping' || step === 'payment' || step === 'placeorder'}
        step3={step === 'payment' || step === 'placeorder'}
        step4={step === 'placeorder'}
      />

      {error && (
        <div className="alert alert-danger" style={{ maxWidth: '800px', margin: '0 auto 1.5rem' }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        {/* Step 1: Shipping */}
        {step === 'shipping' && (
          <div className="glass-card">
            <h2 className="section-title" style={{ fontSize: '1.75rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MapPin size={24} style={{ color: 'var(--primary)' }} />
              <span>Shipping Details</span>
            </h2>

            <form onSubmit={handleShippingSubmit}>
              <div className="form-group">
                <label className="form-label">Delivery Address</label>
                <input
                  type="text"
                  placeholder="123 Main St, Apt 4B"
                  className="form-control"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input
                    type="text"
                    placeholder="New York"
                    className="form-control"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Postal Code</label>
                  <input
                    type="text"
                    placeholder="10001"
                    className="form-control"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Country</label>
                  <input
                    type="text"
                    placeholder="United States"
                    className="form-control"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: '1rem' }}>
                Continue to Payment
              </button>
            </form>
          </div>
        )}

        {/* Step 2: Payment Method */}
        {step === 'payment' && (
          <div className="glass-card">
            <h2 className="section-title" style={{ fontSize: '1.75rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CreditCard size={24} style={{ color: 'var(--primary)' }} />
              <span>Choose Payment Method</span>
            </h2>

            <form onSubmit={handlePaymentSubmit}>
              <div className="form-group" style={{ gap: '1rem', marginBottom: '2rem' }}>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '1.25rem',
                    border: '1px solid var(--border-color)',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    background: paymentType === 'CreditCard' ? 'rgba(99, 102, 241, 0.05)' : 'none',
                    borderColor: paymentType === 'CreditCard' ? 'var(--primary)' : 'var(--border-color)',
                    transition: 'var(--transition)',
                  }}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="CreditCard"
                    checked={paymentType === 'CreditCard'}
                    onChange={() => setPaymentType('CreditCard')}
                    style={{ accentColor: 'var(--primary)', scale: '1.2' }}
                  />
                  <div>
                    <strong style={{ display: 'block' }}>Credit or Debit Card</strong>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Visa, MasterCard, Amex, Discover</span>
                  </div>
                </label>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '1.25rem',
                    border: '1px solid var(--border-color)',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    background: paymentType === 'PayPal' ? 'rgba(99, 102, 241, 0.05)' : 'none',
                    borderColor: paymentType === 'PayPal' ? 'var(--primary)' : 'var(--border-color)',
                    transition: 'var(--transition)',
                  }}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="PayPal"
                    checked={paymentType === 'PayPal'}
                    onChange={() => setPaymentType('PayPal')}
                    style={{ accentColor: 'var(--primary)', scale: '1.2' }}
                  />
                  <div>
                    <strong style={{ display: 'block' }}>PayPal</strong>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Pay instantly using your PayPal wallet</span>
                  </div>
                </label>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setStep('shipping')} style={{ flexBasis: '40%' }}>
                  Back
                </button>
                <button type="submit" className="btn btn-primary" style={{ flexGrow: 1 }}>
                  Continue to Place Order
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Step 3: Review and Place Order */}
        {step === 'placeorder' && (
          <div>
            <div className="glass-card" style={{ marginBottom: '2rem' }}>
              <h2 className="section-title" style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>
                Review Order Summary
              </h2>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <Truck size={16} /> Shipping Info
                  </h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.4' }}>
                    {userInfo.name}<br />
                    {address}<br />
                    {city}, {postalCode}<br />
                    {country}
                  </p>
                </div>

                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <CreditCard size={16} /> Payment Method
                  </h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    {paymentType === 'CreditCard' ? 'Credit/Debit Card' : 'PayPal Wallet'}
                  </p>
                </div>
              </div>

              {/* Items Summary */}
              <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <ShoppingBag size={16} /> Order Items
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                {cartItems.map((item) => (
                  <div key={item._id} style={{ display: 'flex', alignItems: 'center', gap: '1rem', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '0.75rem' }}>
                    <img src={item.image} alt={item.name} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '8px' }} />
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

              {/* Price Calculations */}
              <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border-color)', marginBottom: '2rem' }}>
                <div className="summary-row" style={{ padding: '0.4rem 0' }}>
                  <span>Items Subtotal</span>
                  <span>{formatINR(prices.itemsPrice)}</span>
                </div>
                {prices.discount > 0 && (
                  <div className="summary-row" style={{ padding: '0.4rem 0', color: 'var(--accent)' }}>
                    <span>Discount (10%)</span>
                    <span>-{formatINR(prices.discount)}</span>
                  </div>
                )}
                <div className="summary-row" style={{ padding: '0.4rem 0' }}>
                  <span>Shipping Fee</span>
                  <span>{prices.shippingPrice === 0 ? 'Free' : formatINR(prices.shippingPrice)}</span>
                </div>
                <div className="summary-row" style={{ padding: '0.4rem 0' }}>
                  <span>GST (15%)</span>
                  <span>{formatINR(prices.taxPrice)}</span>
                </div>
                <div className="summary-row" style={{ padding: '0.6rem 0 0', fontWeight: '700', fontSize: '1.1rem', borderTop: '1px solid var(--border-color)', borderBottom: 'none' }}>
                  <span>Order Total</span>
                  <span style={{ color: 'var(--accent)' }}>{formatINR(prices.totalPrice)}</span>
                </div>
              </div>

              {/* Secure Payment Card Details (Mock Form) */}
              <form onSubmit={handlePlaceOrderSubmit}>
                <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <CreditCard size={16} /> Enter Card Details
                </h3>

                <div className="form-group">
                  <label className="form-label">Credit Card Number</label>
                  <input
                    type="text"
                    placeholder="4111 2222 3333 4444"
                    maxLength="19"
                    className="form-control"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Expiration Date</label>
                    <input
                      type="text"
                      placeholder="MM/YY"
                      maxLength="5"
                      className="form-control"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">CVV / Security Code</label>
                    <input
                      type="password"
                      placeholder="•••"
                      maxLength="4"
                      className="form-control"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setStep('payment')} style={{ flexBasis: '30%' }}>
                    Back
                  </button>
                  <button type="submit" className="btn btn-primary" style={{ flexGrow: 1 }} disabled={loading}>
                    {loading ? 'Processing Order...' : `Pay & Place Order (${formatINR(prices.totalPrice)})`}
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

export default CheckoutPage;
