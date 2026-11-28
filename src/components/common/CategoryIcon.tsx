import React from 'react';
import {
  UtensilsCrossed,
  Sandwich,
  Pizza,
  Flame,
  Soup,
  Drumstick,
  CakeSlice,
  CupSoda,
  Coffee,
  Utensils,
} from 'lucide-react';

export const CategoryIcon: React.FC<{ id: string; className?: string }> = ({
  id,
  className = 'w-4 h-4 stroke-[1.5]',
}) => {
  switch (id) {
    case 'biryani':
    case 'kacchi':
    case 'indian':
      return <UtensilsCrossed className={className} />;
    case 'burger':
      return <Sandwich className={className} />;
    case 'pizza':
      return <Pizza className={className} />;
    case 'bbq':
      return <Flame className={className} />;
    case 'chinese':
    case 'thai':
      return <Soup className={className} />;
    case 'chicken':
      return <Drumstick className={className} />;
    case 'dessert':
      return <CakeSlice className={className} />;
    case 'drinks':
      return <CupSoda className={className} />;
    case 'coffee':
      return <Coffee className={className} />;
    default:
      return <Utensils className={className} />;
  }
};
