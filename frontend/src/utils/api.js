/**
 * Helper to perform fetch requests and handle JSON parsing safely,
 * avoiding "Unexpected end of JSON input" errors when responses are empty.
 */
export const safeFetch = async (url, options = {}) => {
  const response = await fetch(url, options);
  
  let data = null;
  const contentType = response.headers.get('content-type');
  
  if (contentType && contentType.includes('application/json')) {
    const text = await response.text();
    if (text) {
      try {
        data = JSON.parse(text);
      } catch (e) {
        console.error('Failed to parse response as JSON:', e);
      }
    }
  }

  if (!response.ok) {
    const errorMsg = (data && data.message) || `Server error: ${response.status} ${response.statusText}`;
    throw new Error(errorMsg);
  }

  return data;
};
