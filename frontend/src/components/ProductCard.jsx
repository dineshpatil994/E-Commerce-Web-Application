import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import Rating from './Rating';
import ProductImage from './ProductImage';
import { formatINR } from '../utils/currency';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();

  const handleAddToCart = (e) => {
    e.preventDefault();
    addToCart(product, 1);
  };

  return (
    <div className="product-card">
      <Link to={`/product/${product._id}`}>
        <div className="card-image-wrapper">
          <ProductImage 
            src={product.image} 
            alt={product.name} 
            className="card-image" 
            category={product.category}
          />
        </div>
      </Link>
      <div className="card-content">
        <span className="card-category">{product.category}</span>
        <Link to={`/product/${product._id}`}>
          <h3 className="card-title">{product.name}</h3>
        </Link>
        <Rating value={product.rating} text={`${product.numReviews} reviews`} />
        
        <div className="card-footer">
          <span className="card-price">{formatINR(product.price)}</span>
          {product.countInStock > 0 ? (
            <button 
              className="btn btn-primary btn-sm btn-icon"
              onClick={handleAddToCart}
              title="Add to Cart"
            >
              <ShoppingCart size={16} />
            </button>
          ) : (
            <span className="badge-stock stock-out">Out of Stock</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
