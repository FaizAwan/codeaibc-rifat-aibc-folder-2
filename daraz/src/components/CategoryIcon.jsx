import React from 'react';
import {
  Baby,
  Car,
  Dumbbell,
  Headphones,
  Lamp,
  Shirt,
  ShoppingBasket,
  Smartphone,
  Sparkles,
  Tv,
  UserCheck,
  Watch,
} from 'lucide-react';

const ICON_MAP = {
  Smartphone,
  Headphones,
  Tv,
  Sparkles,
  Baby,
  ShoppingBasket,
  Lamp,
  Shirt,
  UserCheck,
  Watch,
  Dumbbell,
  Car,
};

export default function CategoryIcon({ name, className = 'w-4 h-4', style }) {
  const Icon = ICON_MAP[name] || Smartphone;
  return <Icon className={className} style={style} />;
}
