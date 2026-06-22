import React, { createContext, useState, useContext, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('cartItems');
    return saved ? JSON.parse(saved) : [];
  });

  const [shippingAddress, setShippingAddress] = useState(() => {
    const saved = localStorage.getItem('shippingAddress');
    return saved ? JSON.parse(saved) : { address: '', city: '', postalCode: '', country: '' };
  });

  const [paymentMethod, setPaymentMethod] = useState(() => {
    const saved = localStorage.getItem('paymentMethod');
    return saved ? JSON.parse(saved) : 'CreditCard';
  });

  const [couponCode, setCouponCode] = useState(() => {
    return localStorage.getItem('couponCode') || '';
  });

  const [prices, setPrices] = useState({
    itemsPrice: 0,
    discount: 0,
    discountedItemsPrice: 0,
    shippingPrice: 0,
    taxPrice: 0,
    totalPrice: 0,
  });

  // Persist cart items
  useEffect(() => {
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
  }, [cartItems]);

  // Persist shipping address
  useEffect(() => {
    localStorage.setItem('shippingAddress', JSON.stringify(shippingAddress));
  }, [shippingAddress]);

  // Persist payment method
  useEffect(() => {
    localStorage.setItem('paymentMethod', JSON.stringify(paymentMethod));
  }, [paymentMethod]);

  // Compute prices whenever cart items or coupon changes
  useEffect(() => {
    const itemsPrice = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
    
    // Calculate 10% discount if AURA10 coupon is active
    const discount = couponCode === 'AURA10' ? Number((itemsPrice * 0.10).toFixed(2)) : 0;
    const discountedItemsPrice = itemsPrice - discount;

    // Free shipping above ₹5000, otherwise ₹200 (free if cart is empty)
    const shippingPrice = discountedItemsPrice >= 5000 || itemsPrice === 0 ? 0 : 200;
    
    // 15% GST on the discounted items subtotal
    const taxPrice = Number((0.15 * discountedItemsPrice).toFixed(2));
    const totalPrice = Number((discountedItemsPrice + shippingPrice + taxPrice).toFixed(2));

    setPrices({
      itemsPrice: Number(itemsPrice.toFixed(2)),
      discount,
      discountedItemsPrice: Number(discountedItemsPrice.toFixed(2)),
      shippingPrice,
      taxPrice,
      totalPrice,
    });
  }, [cartItems, couponCode]);

  const addToCart = (product, qty) => {
    setCartItems((prevItems) => {
      const existItem = prevItems.find((x) => x._id === product._id);

      if (existItem) {
        return prevItems.map((x) =>
          x._id === product._id ? { ...x, qty: Number(qty) } : x
        );
      } else {
        return [
          ...prevItems,
          {
            _id: product._id,
            name: product.name,
            image: product.image,
            images: product.images || [product.image],
            price: product.price,
            countInStock: product.countInStock,
            qty: Number(qty),
          },
        ];
      }
    });
  };

  const removeFromCart = (id) => {
    setCartItems((prevItems) => prevItems.filter((x) => x._id !== id));
  };

  const saveShippingAddress = (data) => {
    setShippingAddress(data);
  };

  const savePaymentMethod = (method) => {
    setPaymentMethod(method);
  };

  const applyCoupon = (code) => {
    if (code.toUpperCase() === 'AURA10') {
      setCouponCode('AURA10');
      localStorage.setItem('couponCode', 'AURA10');
      return true;
    }
    return false;
  };

  const removeCoupon = () => {
    setCouponCode('');
    localStorage.removeItem('couponCode');
  };

  const clearCart = () => {
    setCartItems([]);
    removeCoupon();
    localStorage.removeItem('cartItems');
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        shippingAddress,
        paymentMethod,
        couponCode,
        prices,
        addToCart,
        removeFromCart,
        saveShippingAddress,
        savePaymentMethod,
        applyCoupon,
        removeCoupon,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
