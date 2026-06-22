import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { safeFetch } from '../utils/api';

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [category, setCategory] = useState('All');
  const [sortOrder, setSortOrder] = useState('default');

  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const searchKeyword = searchParams.get('search') || '';

  const categories = ['All', 'Electronics', 'Apparel', 'Home Decor'];

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        let url = `/api/products?keyword=${searchKeyword}`;
        if (category !== 'All') {
          url += `&category=${category}`;
        }
        
        const data = await safeFetch(url);

        setProducts(data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchProducts();
  }, [searchKeyword, category]);

  // Sort logic
  const getSortedProducts = () => {
    let sorted = [...products];
    if (sortOrder === 'price-low') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortOrder === 'price-high') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortOrder === 'rating') {
      sorted.sort((a, b) => b.rating - a.rating);
    }
    return sorted;
  };

  const sortedProducts = getSortedProducts();
  const headphonesProduct = products.find((p) => p.name === 'Nebula Sound Pro');
  const headphonesId = headphonesProduct ? headphonesProduct._id : '';

  return (
    <div>
      {/* Banner */}
      {!searchKeyword && (
        <div className="banner">
          <div className="banner-content">
            <span className="banner-subtitle">New Collection</span>
            <h1 className="banner-title">Premium Sound. Minimalist Design.</h1>
            <p className="banner-desc">
              Discover the new Nebula Sound Pro headphones. Designed for ultimate acoustic performance, comfort, and noise isolation.
            </p>
            <Link to={headphonesId ? `/product/${headphonesId}` : '#'} className="btn btn-primary">
              Shop Now
            </Link>
          </div>
          {/* Decorative shapes or abstract graphic */}
          <div style={{ display: 'flex', justifyContent: 'center', width: '30%', position: 'relative', zIndex: 1 }}>
            <img 
              src="/images/headphones.png" 
              alt="Headphones" 
              style={{ width: '100%', maxWidth: '280px', transform: 'rotate(15deg)', filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.5))' }} 
            />
          </div>
        </div>
      )}

      {/* Catalog Title */}
      <h2 className="section-title">
        {searchKeyword ? `Search Results for "${searchKeyword}"` : 'Explore Our Catalog'}
      </h2>

      {/* Controls */}
      <div className="catalog-controls">
        {/* Category Filters */}
        <div className="filter-group">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`filter-btn ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Sort selector */}
        <select
          className="sort-select"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
        >
          <option value="default">Sort by: Default</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="rating">Rating: Highest First</option>
        </select>
      </div>

      {/* Product Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="alert alert-info">Loading products...</div>
        </div>
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : sortedProducts.length === 0 ? (
        <div className="alert alert-info">No products found. Please try another search or filter.</div>
      ) : (
        <div className="products-grid">
          {sortedProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default HomePage;
