export type CategoryIconName =
  | 'Car'
  | 'Utensils'
  | 'Shirt'
  | 'Dumbbell'
  | 'Wifi'
  | 'Home'
  | 'BookOpen'
  | 'HeartPulse'
  | 'Gamepad2'
  | 'Layers'
  | 'ShoppingBag'
  | 'Coffee'
  | 'Plane'
  | 'Gift'
  | 'Music'
  | 'Wrench'
  | 'PawPrint'
  | 'Baby'
  | 'Fuel'
  | 'Camera'
  | 'Zap'
  | 'Briefcase'
  | 'Tag';

export interface Category {
  id: string;
  name: string;
  icon: CategoryIconName;
  color: string;
  isCustom?: boolean;
}

export interface Expense {
  id: string;
  amount: number;
  categoryId: string;
  date: string; // Local YYYY-MM-DD
  note?: string;
  createdAt: number;
  updatedAt?: number;
}

export type ThemeMode = 'light' | 'dark';

export type ActiveTab = 'dashboard' | 'history' | 'backup';

export type HistoryPeriodFilter = 'all' | 'day' | 'week' | 'month';

export interface BackupPayload {
  version: number;
  exportedAt: string;
  expenses: Expense[];
  customCategories: Category[];
  monthlyLimit: number | null;
}
