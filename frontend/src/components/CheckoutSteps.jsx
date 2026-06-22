import React from 'react';

const CheckoutSteps = ({ step1, step2, step3, step4 }) => {
  return (
    <div className="checkout-steps">
      <div className={`step-item ${step1 ? 'complete' : ''}`}>
        <span>Sign In</span>
      </div>
      <div className={`step-divider ${step1 ? 'active' : ''}`}></div>

      <div className={`step-item ${step2 ? 'active' : ''} ${step3 || step4 ? 'complete' : ''}`}>
        <span>Shipping</span>
      </div>
      <div className={`step-divider ${step2 || step3 ? 'active' : ''}`}></div>

      <div className={`step-item ${step3 ? 'active' : ''} ${step4 ? 'complete' : ''}`}>
        <span>Payment</span>
      </div>
      <div className={`step-divider ${step3 || step4 ? 'active' : ''}`}></div>

      <div className={`step-item ${step4 ? 'active' : ''}`}>
        <span>Place Order</span>
      </div>
    </div>
  );
};

export default CheckoutSteps;
