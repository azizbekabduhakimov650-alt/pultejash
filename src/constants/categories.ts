import { Category, CategoryIconName } from '../types/expense';

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'transport',
    name: 'Transport',
    icon: 'Car',
    color: '#2563EB',
  },
  {
    id: 'ovqat',
    name: 'Ovqat',
    icon: 'Utensils',
    color: '#EA580C',
  },
  {
    id: 'kiyim',
    name: 'Kiyim',
    icon: 'Shirt',
    color: '#9333EA',
  },
  {
    id: 'sport',
    name: 'Sport zali',
    icon: 'Dumbbell',
    color: '#059669',
  },
  {
    id: 'aloqa',
    name: 'Aloqa va internet',
    icon: 'Wifi',
    color: '#0284C7',
  },
  {
    id: 'uy',
    name: 'Uy xarajatlari',
    icon: 'Home',
    color: '#D97706',
  },
  {
    id: 'oqish',
    name: "O'qish",
    icon: 'BookOpen',
    color: '#4F46E5',
  },
  {
    id: 'sogliq',
    name: "Sog'liq",
    icon: 'HeartPulse',
    color: '#E11D48',
  },
  {
    id: 'kongilochar',
    name: "Ko'ngilochar",
    icon: 'Gamepad2',
    color: '#DB2777',
  },
  {
    id: 'boshqa',
    name: 'Boshqa',
    icon: 'Layers',
    color: '#64748B',
  },
];

export const CUSTOM_ICON_OPTIONS: { name: CategoryIconName; label: string }[] = [
  { name: 'ShoppingBag', label: 'Xarid' },
  { name: 'Coffee', label: 'Qahva' },
  { name: 'Plane', label: 'Sayohat' },
  { name: 'Gift', label: "Sovg'a" },
  { name: 'Music', label: 'Musiqa' },
  { name: 'Wrench', label: "Ta'mir" },
  { name: 'Fuel', label: "Yoqilg'i" },
  { name: 'Zap', label: 'Kommunal' },
  { name: 'Briefcase', label: 'Ish' },
  { name: 'Baby', label: 'Farzand' },
  { name: 'PawPrint', label: 'Hayvonlar' },
  { name: 'Camera', label: 'Foto' },
  { name: 'Tag', label: 'Umumiy' },
];

export const CUSTOM_COLOR_OPTIONS: string[] = [
  '#059669',
  '#2563EB',
  '#0284C7',
  '#4F46E5',
  '#9333EA',
  '#DB2777',
  '#E11D48',
  '#EA580C',
  '#D97706',
  '#0D9488',
  '#475569',
];

export const QUICK_AMOUNTS: number[] = [5000, 10000, 50000, 100000];
