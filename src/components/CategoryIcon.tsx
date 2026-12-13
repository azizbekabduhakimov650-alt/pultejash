import React from 'react';
import {
  Baby,
  BookOpen,
  Briefcase,
  Camera,
  Car,
  Coffee,
  Dumbbell,
  Fuel,
  Gamepad2,
  Gift,
  HeartPulse,
  Home,
  Layers,
  Music,
  PawPrint,
  Plane,
  Shirt,
  ShoppingBag,
  Tag,
  Utensils,
  Wifi,
  Wrench,
  Zap,
} from 'lucide-react';
import { CategoryIconName } from '../types/expense';

interface CategoryIconProps {
  name: CategoryIconName;
  className?: string;
  strokeWidth?: number;
}

const ICON_MAP: Record<CategoryIconName, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  Car,
  Utensils,
  Shirt,
  Dumbbell,
  Wifi,
  Home,
  BookOpen,
  HeartPulse,
  Gamepad2,
  Layers,
  ShoppingBag,
  Coffee,
  Plane,
  Gift,
  Music,
  Wrench,
  PawPrint,
  Baby,
  Fuel,
  Camera,
  Zap,
  Briefcase,
  Tag,
};

export function CategoryIcon({ name, className = 'w-5 h-5', strokeWidth = 2 }: CategoryIconProps) {
  const IconComponent = ICON_MAP[name] || Layers;
  return <IconComponent className={className} strokeWidth={strokeWidth} />;
}
