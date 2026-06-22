import React, { useState } from 'react';
import { 
  Laptop, 
  Shirt, 
  Footprints, 
  Home, 
  Sofa, 
  BookOpen, 
  Sparkles, 
  Dumbbell, 
  Gamepad, 
  Apple, 
  Cable, 
  Smartphone, 
  Watch, 
  Car, 
  Bone, 
  ShoppingBag 
} from 'lucide-react';

const ProductImage = ({ src, alt, className, style, category }) => {
  const [error, setError] = useState(false);

  const getCategoryIcon = (cat) => {
    const size = 36;
    switch (cat) {
      case 'Electronics': return <Smartphone size={size} />;
      case 'Fashion': return <Shirt size={size} />;
      case 'Footwear': return <Footprints size={size} />;
      case 'Home & Kitchen': return <Home size={size} />;
      case 'Furniture': return <Sofa size={size} />;
      case 'Books': return <BookOpen size={size} />;
      case 'Beauty': return <Sparkles size={size} />;
      case 'Sports': return <Dumbbell size={size} />;
      case 'Toys': return <Gamepad size={size} />;
      case 'Grocery': return <Apple size={size} />;
      case 'Mobile Accessories': return <Cable size={size} />;
      case 'Computers': return <Laptop size={size} />;
      case 'Watches': return <Watch size={size} />;
      case 'Automotive': return <Car size={size} />;
      case 'Pet Supplies': return <Bone size={size} />;
      default: return <ShoppingBag size={size} />;
    }
  };

  const imageSrc = src || '/images/placeholder.svg';

  if (error) {
    return (
      <div 
        className="product-image-fallback" 
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.08) 0%, rgba(16, 185, 129, 0.08) 100%)',
          color: 'var(--primary)',
          padding: '1.5rem',
          textAlign: 'center',
          boxSizing: 'border-box',
          ...style
        }}
      >
        {getCategoryIcon(category)}
        <span 
          style={{ 
            fontSize: '0.7rem', 
            marginTop: '0.6rem', 
            opacity: 0.6, 
            fontWeight: '700', 
            letterSpacing: '0.05em',
            textTransform: 'uppercase' 
          }}
        >
          {category || 'Aura Item'}
        </span>
      </div>
    );
  }

  return (
    <img 
      src={imageSrc} 
      alt={alt} 
      className={className} 
      style={style} 
      onError={() => setError(true)} 
    />
  );
};

export default ProductImage;
