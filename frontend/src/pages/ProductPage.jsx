import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Minus, ShoppingCart, Check, Heart, ChevronRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import Rating from '../components/Rating';
import ProductImage from '../components/ProductImage';
import ProductCard from '../components/ProductCard';
import { safeFetch } from '../utils/api';
import { formatINR } from '../utils/currency';

const ProductPage = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { userInfo } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  // Gallery Active Image
  const [selectedImage, setSelectedImage] = useState('');

  // Hover zoom effect states
  const [zoomStyle, setZoomStyle] = useState({ transformOrigin: 'center' });

  // Recommendations
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [recommendedProducts, setRecommendedProducts] = useState([]);

  // Review states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState(null);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await safeFetch(`/api/products/${id}`);
        setProduct(data);
        setSelectedImage(data.image);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, reviewSuccess]);

  // Fetch recommendations
  useEffect(() => {
    if (!product) return;

    const fetchRecommendations = async () => {
      try {
        // Fetch related products (same category)
        const categoryData = await safeFetch(`/api/products?category=${product.category}`);
        setRelatedProducts(categoryData.filter((p) => p._id !== product._id).slice(0, 4));

        // Fetch similar category recommendations (different categories)
        const allData = await safeFetch('/api/products');
        setRecommendedProducts(allData.filter((p) => p.category !== product.category).slice(0, 4));
      } catch (err) {
        console.error('Failed to load recommendations', err);
      }
    };

    fetchRecommendations();
  }, [product]);

  const handleQtyChange = (type) => {
    if (type === 'inc') {
      if (qty < product.countInStock) {
        setQty((prev) => prev + 1);
      }
    } else {
      if (qty > 1) {
        setQty((prev) => prev - 1);
      }
    }
  };

  const handleAddToCart = () => {
    addToCart(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 3000);
  };

  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.target.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomStyle({
      transformOrigin: `${x}% ${y}%`,
      transform: 'scale(1.5)',
    });
  };

  const handleMouseLeave = () => {
    setZoomStyle({
      transformOrigin: 'center',
      transform: 'scale(1)',
    });
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewLoading(true);
    setReviewError(null);
    setReviewSuccess(false);

    try {
      await safeFetch(`/api/products/${id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`,
        },
        body: JSON.stringify({ rating, comment }),
      });

      setReviewSuccess(true);
      setComment('');
      setRating(5);
      setReviewLoading(false);
    } catch (err) {
      setReviewError(err.message);
      setReviewLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem' }}>
        <div className="alert alert-info">Loading product details...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Link to="/" className="btn btn-secondary btn-sm" style={{ marginBottom: '2rem' }}>
          <ArrowLeft size={16} /> Back to Products
        </Link>
        <div className="alert alert-danger">{error}</div>
      </div>
    );
  }

  // Fallback gallery images if none are set on product
  const galleryImages = product.images && product.images.length > 0 ? product.images : [product.image];

  return (
    <div>
      {/* Back button */}
      <Link to="/" className="btn btn-secondary btn-sm" style={{ marginBottom: '2rem' }}>
        <ArrowLeft size={16} /> Back to Catalog
      </Link>

      {/* Success notification */}
      {added && (
        <div className="alert alert-success">
          <Check size={18} />
          <span>Added {qty} {qty > 1 ? 'items' : 'item'} to cart!</span>
          <Link to="/cart" style={{ marginLeft: 'auto', fontWeight: 'bold', textDecoration: 'underline' }}>
            View Cart
          </Link>
        </div>
      )}

      {/* Product Detail Grid */}
      <div className="detail-grid">
        {/* Left Side: Images & Gallery */}
        <div>
          <div 
            className="detail-image-box" 
            style={{ overflow: 'hidden', cursor: 'zoom-in', position: 'relative' }}
          >
            <ProductImage 
              src={selectedImage} 
              alt={product.name} 
              className="detail-img" 
              category={product.category}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transition: 'transform 0.2s ease-out',
                ...zoomStyle
              }}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
            />
          </div>

          {/* Thumbnails list */}
          {galleryImages.length > 1 && (
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem', flexWrap: 'wrap' }}>
              {galleryImages.map((img, index) => (
                <div
                  key={index}
                  onClick={() => setSelectedImage(img)}
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    border: `2px solid ${selectedImage === img ? 'var(--primary)' : 'var(--border-color)'}`,
                    cursor: 'pointer',
                    background: 'var(--surface-color)',
                    transition: 'var(--transition)'
                  }}
                >
                  <ProductImage src={img} alt={`Thumbnail ${index}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} category={product.category} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Product Info */}
        <div className="detail-info">
          <span className="detail-brand">{product.brand}</span>
          <h1 className="detail-name">{product.name}</h1>
          
          <div className="detail-meta">
            <Rating value={product.rating} text={`${product.numReviews} ratings`} />
            <span className={`badge-stock ${product.countInStock > 0 ? 'stock-in' : 'stock-out'}`}>
              {product.countInStock > 0 ? 'In Stock' : 'Out of Stock'}
            </span>
          </div>

          <div className="detail-price">{formatINR(product.price)}</div>
          
          <p className="detail-desc">{product.description}</p>

          {product.countInStock > 0 && (
            <div className="purchase-actions">
              <div className="qty-selector">
                <button className="qty-btn" onClick={() => handleQtyChange('dec')}>
                  <Minus size={14} />
                </button>
                <span className="qty-value">{qty}</span>
                <button className="qty-btn" onClick={() => handleQtyChange('inc')}>
                  <Plus size={14} />
                </button>
              </div>

              <button className="btn btn-primary" onClick={handleAddToCart} style={{ flexGrow: 1 }}>
                <ShoppingCart size={18} />
                <span>Add to Cart</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Recommendations Section */}
      <div style={{ marginTop: '4rem', display: 'flex', flexDirection: 'column', gap: '4rem' }}>
        {/* Related products same category */}
        {relatedProducts.length > 0 && (
          <div>
            <h2 className="section-title" style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>
              Related Products in {product.category}
            </h2>
            <div className="products-grid">
              {relatedProducts.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        )}

        {/* Similar recommendations other categories */}
        {recommendedProducts.length > 0 && (
          <div>
            <h2 className="section-title" style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>
              You May Also Like
            </h2>
            <div className="products-grid">
              {recommendedProducts.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Reviews Section */}
      <div className="reviews-section">
        <h2 className="section-title" style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>
          Customer Reviews
        </h2>

        {product.reviews.length === 0 && (
          <div className="alert alert-info" style={{ marginBottom: '2rem' }}>
            No reviews yet. Be the first to share your thoughts!
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '3rem' }}>
          {/* Reviews list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {product.reviews.map((review) => (
              <div key={review._id} className="review-item">
                <div className="review-header">
                  <span className="review-user">{review.name}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <Rating value={review.rating} />
                <p className="review-comment" style={{ marginTop: '0.5rem' }}>
                  {review.comment}
                </p>
              </div>
            ))}
          </div>

          {/* Add review form */}
          <div>
            <div className="glass-card" style={{ padding: '2rem' }}>
              <h3 className="section-title" style={{ fontSize: '1.25rem', marginBottom: '1.25rem' }}>
                Write a Review
              </h3>

              {reviewSuccess && (
                <div className="alert alert-success">Review submitted successfully!</div>
              )}
              {reviewError && <div className="alert alert-danger">{reviewError}</div>}

              {userInfo ? (
                <form onSubmit={handleReviewSubmit}>
                  <div className="form-group">
                    <label className="form-label">Rating</label>
                    <select
                      className="form-control"
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                    >
                      <option value="5">5 - Excellent</option>
                      <option value="4">4 - Very Good</option>
                      <option value="3">3 - Good</option>
                      <option value="2">2 - Fair</option>
                      <option value="1">1 - Poor</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Review Comment</label>
                    <textarea
                      rows="4"
                      className="form-control"
                      placeholder="Share your experience with this product..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      required
                      style={{ resize: 'vertical' }}
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary btn-block"
                    disabled={reviewLoading}
                  >
                    {reviewLoading ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              ) : (
                <div>
                  <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                    Please sign in to write a review.
                  </p>
                  <Link to={`/login?redirect=/product/${product._id}`} className="btn btn-secondary btn-block">
                    Sign In to Review
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductPage;
