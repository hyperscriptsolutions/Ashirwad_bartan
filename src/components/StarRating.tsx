'use client';
import React from 'react';
import { Star } from 'lucide-react';
import { getStarLabel } from '../utils/format';

interface StarRatingProps {
  rating: number;
  count?: number;
  size?: 'sm' | 'md';
  showValue?: boolean;
}

export const StarRating: React.FC<StarRatingProps> = ({
  rating,
  count,
  size = 'sm',
  showValue = true,
}) => {
  const iconClass = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  const rounded = Math.round(rating);

  return (
    <div className="inline-flex items-center gap-1.5" aria-label={getStarLabel(rating)}>
      <div className="flex items-center gap-0.5 text-[#C69B4B]" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${iconClass} ${star <= rounded ? 'fill-[#C69B4B] text-[#C69B4B]' : 'fill-transparent text-[#D6CEC2]'}`}
            strokeWidth={1.75}
          />
        ))}
      </div>
      {showValue && (
        <span className={`${size === 'sm' ? 'text-xs' : 'text-sm'} font-medium text-[#333333]`}>
          {rating.toFixed(1)}
        </span>
      )}
      {typeof count === 'number' && (
        <span className={`${size === 'sm' ? 'text-xs' : 'text-sm'} text-[#78716A]`}>
          ({count})
        </span>
      )}
    </div>
  );
};
