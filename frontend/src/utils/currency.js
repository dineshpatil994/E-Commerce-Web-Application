/**
 * Format a numeric price value to Indian Rupees (INR) with proper commas
 * and currency styling (e.g. ₹1,29,999.00).
 */
export const formatINR = (amount) => {
  const value = typeof amount === 'number' ? amount : Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(value);
};
