import React from 'react';
import { Star, StarHalf } from 'lucide-react';

const Rating = ({ value, text, color = '#fbbf24' }) => {
  return (
    <div className='card-rating'>
      <div className='rating-stars' style={{ color }}>
        <span>
          {value >= 1 ? (
            <Star size={16} fill="currentColor" />
          ) : value >= 0.5 ? (
            <StarHalf size={16} fill="currentColor" />
          ) : (
            <Star size={16} className="empty" />
          )}
        </span>
        <span>
          {value >= 2 ? (
            <Star size={16} fill="currentColor" />
          ) : value >= 1.5 ? (
            <StarHalf size={16} fill="currentColor" />
          ) : (
            <Star size={16} className="empty" />
          )}
        </span>
        <span>
          {value >= 3 ? (
            <Star size={16} fill="currentColor" />
          ) : value >= 2.5 ? (
            <StarHalf size={16} fill="currentColor" />
          ) : (
            <Star size={16} className="empty" />
          )}
        </span>
        <span>
          {value >= 4 ? (
            <Star size={16} fill="currentColor" />
          ) : value >= 3.5 ? (
            <StarHalf size={16} fill="currentColor" />
          ) : (
            <Star size={16} className="empty" />
          )}
        </span>
        <span>
          {value >= 5 ? (
            <Star size={16} fill="currentColor" />
          ) : value >= 4.5 ? (
            <StarHalf size={16} fill="currentColor" />
          ) : (
            <Star size={16} className="empty" />
          )}
        </span>
      </div>
      {text && <span className='rating-count'>{text}</span>}
    </div>
  );
};

export default Rating;
