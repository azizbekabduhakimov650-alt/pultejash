import { DEFAULT_CATEGORIES } from '../constants/categories';
import { BackupPayload, Category, CategoryIconName, Expense, ThemeMode } from '../types/expense';
import { isValidDateKey } from './format';

const STORAGE_KEYS = {
  EXPENSES: 'sarf_expenses_v1',
  CUSTOM_CATEGORIES: 'sarf_custom_categories_v1',
  MONTHLY_LIMIT: 'sarf_monthly_limit_v1',
  THEME: 'sarf_theme',
};

const VALID_ICONS = new Set<CategoryIconName>([
  'Car',
  'Utensils',
  'Shirt',
  'Dumbbell',
  'Wifi',
  'Home',
  'BookOpen',
  'HeartPulse',
  'Gamepad2',
  'Layers',
  'ShoppingBag',
  'Coffee',
  'Plane',
  'Gift',
  'Music',
  'Wrench',
  'PawPrint',
  'Baby',
  'Fuel',
  'Camera',
  'Zap',
  'Briefcase',
  'Tag',
]);

export function loadExpenses(): Expense[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.EXPENSES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidExpense);
  } catch {
    return [];
  }
}

export function saveExpenses(expenses: Expense[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
  } catch {
    // Storage full or unavailable
  }
}

export function loadCustomCategories(): Category[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_CATEGORIES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidCategory).map((c) => ({ ...c, isCustom: true }));
  } catch {
    return [];
  }
}

export function saveCustomCategories(categories: Category[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CUSTOM_CATEGORIES, JSON.stringify(categories));
  } catch {
    // Storage full or unavailable
  }
}

export function loadMonthlyLimit(): number | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MONTHLY_LIMIT);
    if (!raw) return null;
    const val = Number(raw);
    return Number.isFinite(val) && val > 0 ? Math.round(val) : null;
  } catch {
    return null;
  }
}

export function saveMonthlyLimit(limit: number | null): void {
  try {
    if (limit === null || limit <= 0) {
      localStorage.removeItem(STORAGE_KEYS.MONTHLY_LIMIT);
    } else {
      localStorage.setItem(STORAGE_KEYS.MONTHLY_LIMIT, String(Math.round(limit)));
    }
  } catch {
    // ignore
  }
}

export function loadTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.THEME);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  } catch {
    // ignore
  }
}

export function isValidExpense(item: unknown): item is Expense {
  if (!item || typeof item !== 'object') return false;
  const obj = item as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    obj.id.length > 0 &&
    typeof obj.amount === 'number' &&
    Number.isFinite(obj.amount) &&
    obj.amount > 0 &&
    typeof obj.categoryId === 'string' &&
    obj.categoryId.length > 0 &&
    isValidDateKey(obj.date) &&
    typeof obj.createdAt === 'number' &&
    Number.isFinite(obj.createdAt)
  );
}

export function isValidCategory(item: unknown): item is Category {
  if (!item || typeof item !== 'object') return false;
  const obj = item as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    obj.id.length > 0 &&
    typeof obj.name === 'string' &&
    obj.name.trim().length > 0 &&
    typeof obj.icon === 'string' &&
    VALID_ICONS.has(obj.icon as CategoryIconName) &&
    typeof obj.color === 'string' &&
    /^#[0-9A-Fa-f]{6}$/.test(obj.color)
  );
}

export function parseBackupFile(rawJson: string): {
  ok: true;
  payload: BackupPayload;
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: "Fayl formati noto'g'ri." };
    }
    const obj = parsed as Record<string, unknown>;
    if (!Array.isArray(obj.expenses)) {
      return { ok: false, error: "Faylda xarajatlar ro'yxati topilmadi." };
    }

    const validExpenses = obj.expenses.filter(isValidExpense);
    if (obj.expenses.length > 0 && validExpenses.length === 0) {
      return { ok: false, error: "Xarajat yozuvlari yaroqsiz ko'rinishda." };
    }

    const defaultIds = new Set(DEFAULT_CATEGORIES.map((c) => c.id));
    const validCustomCategories = Array.isArray(obj.customCategories)
      ? obj.customCategories
          .filter(isValidCategory)
          .filter((c) => !defaultIds.has(c.id))
          .map((c) => ({ ...c, isCustom: true }))
      : [];

    const monthlyLimit =
      typeof obj.monthlyLimit === 'number' && Number.isFinite(obj.monthlyLimit) && obj.monthlyLimit > 0
        ? Math.round(obj.monthlyLimit)
        : null;

    return {
      ok: true,
      payload: {
        version: typeof obj.version === 'number' ? obj.version : 1,
        exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
        expenses: validExpenses,
        customCategories: validCustomCategories,
        monthlyLimit,
      },
    };
  } catch {
    return { ok: false, error: "JSON faylni o'qib bo'lmadi. Fayl buzilmaganligini tekshiring." };
  }
}
