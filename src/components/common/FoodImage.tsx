import React, { useState, useEffect } from 'react';

interface FoodImageProps {
  src?: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
}

const FALLBACK_FOOD_SVG =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'><rect width='400' height='300' fill='%23f2ede4'/><circle cx='200' cy='150' r='74' fill='%23fdfcfa' stroke='%23d7cec0' stroke-width='4'/><circle cx='200' cy='150' r='50' fill='none' stroke='%23e76f56' stroke-width='2.5' stroke-dasharray='6 6'/><path d='M180 150h40M200 130v40' stroke='%23d6381c' stroke-width='3' stroke-linecap='round'/></svg>";

export const FoodImage: React.FC<FoodImageProps> = ({
  src,
  alt,
  className = '',
  loading = 'lazy',
}) => {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_FOOD_SVG);

  useEffect(() => {
    setImgSrc(src || FALLBACK_FOOD_SVG);
  }, [src]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading={loading}
      onError={() => {
        if (imgSrc !== FALLBACK_FOOD_SVG) {
          setImgSrc(FALLBACK_FOOD_SVG);
        }
      }}
      className={`bg-surface-100 ${className}`}
    />
  );
};
