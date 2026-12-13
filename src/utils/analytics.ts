import { Category, Expense } from '../types/expense';
import {
  addDaysToKey,
  getDaysInMonth,
  getMondayDate,
  getShortWeekdayLabel,
  formatShortDate,
  toLocalDateKey,
} from './format';

export interface PeriodComparison {
  current: number;
  previous: number;
  percentChange: number | null; // null if previous === 0 and current > 0
  direction: 'up' | 'down' | 'flat';
}

export interface CategoryBreakdownItem {
  categoryId: string;
  name: string;
  color: string;
  total: number;
  percentage: number;
}

export interface DailyBarItem {
  dateKey: string;
  label: string;
  fullDateLabel: string;
  total: number;
  isToday: boolean;
}

export interface DashboardMetrics {
  today: PeriodComparison;
  week: PeriodComparison;
  month: PeriodComparison;
  topCategory: {
    category: Category;
    total: number;
    percentage: number;
  } | null;
  dailyAverageMonth: number;
  categoryBreakdown: CategoryBreakdownItem[];
  last7Days: DailyBarItem[];
  monthLimitStatus: {
    limit: number;
    spent: number;
    remaining: number;
    percentUsed: number;
    remainingDays: number;
    dailyAllowance: number;
    zone: 'safe' | 'warning' | 'danger';
  } | null;
}

function computeComparison(current: number, previous: number): PeriodComparison {
  if (previous === 0) {
    if (current === 0) {
      return { current, previous, percentChange: 0, direction: 'flat' };
    }
    return { current, previous, percentChange: null, direction: 'up' };
  }
  const diff = current - previous;
  const pct = Math.round((diff / previous) * 100);
  return {
    current,
    previous,
    percentChange: pct,
    direction: pct > 0 ? 'up' : pct < 0 ? 'down' : 'flat',
  };
}

export function computeDashboardMetrics(
  expenses: Expense[],
  categories: Category[],
  monthlyLimit: number | null,
  now: Date = new Date()
): DashboardMetrics {
  const todayKey = toLocalDateKey(now);
  const yesterdayKey = addDaysToKey(todayKey, -1);

  // This week: Monday -> Today
  const mondayDate = getMondayDate(now);
  const mondayKey = toLocalDateKey(mondayDate);
  const dayOfWeekIndex = now.getDay() === 0 ? 6 : now.getDay() - 1; // 0=Mon..6=Sun

  // Previous week elapsed span: PrevMonday -> PrevMonday + dayOfWeekIndex
  const prevMondayDate = new Date(mondayDate);
  prevMondayDate.setDate(prevMondayDate.getDate() - 7);
  const prevMondayKey = toLocalDateKey(prevMondayDate);
  const prevWeekEndDate = new Date(prevMondayDate);
  prevWeekEndDate.setDate(prevWeekEndDate.getDate() + dayOfWeekIndex);
  const prevWeekEndKey = toLocalDateKey(prevWeekEndDate);

  // This month: 1st of current month -> end of current month (or today)
  const year = now.getFullYear();
  const monthIdx = now.getMonth();
  const currentDay = now.getDate();
  const monthPrefix = `${year}-${String(monthIdx + 1).padStart(2, '0')}`;
  const monthStartKey = `${monthPrefix}-01`;

  // Previous month elapsed span: 1st of prev month -> min(currentDay, daysInPrevMonth)
  const prevMonthDate = new Date(year, monthIdx - 1, 1);
  const prevYear = prevMonthDate.getFullYear();
  const prevMonthIdx = prevMonthDate.getMonth();
  const daysInPrevMonth = getDaysInMonth(prevYear, prevMonthIdx);
  const prevEndDay = Math.min(currentDay, daysInPrevMonth);
  const prevMonthPrefix = `${prevYear}-${String(prevMonthIdx + 1).padStart(2, '0')}`;
  const prevMonthStartKey = `${prevMonthPrefix}-01`;
  const prevMonthElapsedEndKey = `${prevMonthPrefix}-${String(prevEndDay).padStart(2, '0')}`;

  let todayTotal = 0;
  let yesterdayTotal = 0;
  let weekTotal = 0;
  let prevWeekTotal = 0;
  let monthTotal = 0;
  let prevMonthTotal = 0;

  const monthCategoryTotals = new Map<string, number>();
  const dayTotalsMap = new Map<string, number>();

  for (const exp of expenses) {
    const { date, amount, categoryId } = exp;

    dayTotalsMap.set(date, (dayTotalsMap.get(date) || 0) + amount);

    if (date === todayKey) {
      todayTotal += amount;
    } else if (date === yesterdayKey) {
      yesterdayTotal += amount;
    }

    if (date >= mondayKey && date <= todayKey) {
      weekTotal += amount;
    } else if (date >= prevMondayKey && date <= prevWeekEndKey) {
      prevWeekTotal += amount;
    }

    // Current month includes all expenses in current calendar month (even if future date within month, or up to end of month)
    if (date.startsWith(monthPrefix)) {
      monthTotal += amount;
      monthCategoryTotals.set(categoryId, (monthCategoryTotals.get(categoryId) || 0) + amount);
    } else if (date >= prevMonthStartKey && date <= prevMonthElapsedEndKey) {
      prevMonthTotal += amount;
    }
  }

  // Fallback: if user has expenses in previous days only and current month is empty,
  // still compute month breakdown cleanly (0).
  const categoryMap = new Map<string, Category>(categories.map((c) => [c.id, c]));
  const fallbackCategory = categories.find((c) => c.id === 'boshqa') || categories[0];

  const mergedCategoryTotals = new Map<string, number>();
  for (const [catId, total] of monthCategoryTotals.entries()) {
    const resolvedId = categoryMap.has(catId) ? catId : fallbackCategory.id;
    mergedCategoryTotals.set(resolvedId, (mergedCategoryTotals.get(resolvedId) || 0) + total);
  }

  const categoryBreakdown: CategoryBreakdownItem[] = Array.from(mergedCategoryTotals.entries())
    .map(([categoryId, total]) => {
      const cat = categoryMap.get(categoryId) || fallbackCategory;
      return {
        categoryId,
        name: cat.name,
        color: cat.color,
        total,
        percentage: monthTotal > 0 ? Math.round((total / monthTotal) * 100) : 0,
      };
    })
    .sort((a, b) => b.total - a.total);

  const topItem = categoryBreakdown[0];
  const topCategory = topItem
    ? {
        category: categoryMap.get(topItem.categoryId) || fallbackCategory,
        total: topItem.total,
        percentage: topItem.percentage,
      }
    : null;

  // Daily average in current month (up to today's day-of-month, so day 12 => monthTotal / 12)
  const dailyAverageMonth = currentDay > 0 ? Math.round(monthTotal / currentDay) : 0;

  // Last 7 days bar data (6 days ago -> today)
  const last7Days: DailyBarItem[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    const dKey = addDaysToKey(todayKey, offset);
    last7Days.push({
      dateKey: dKey,
      label: offset === 0 ? 'Bugun' : getShortWeekdayLabel(dKey),
      fullDateLabel: formatShortDate(dKey),
      total: dayTotalsMap.get(dKey) || 0,
      isToday: offset === 0,
    });
  }

  // Monthly limit status
  let monthLimitStatus: DashboardMetrics['monthLimitStatus'] = null;
  if (monthlyLimit !== null && monthlyLimit > 0) {
    const daysInCurrentMonth = getDaysInMonth(year, monthIdx);
    const remainingDays = Math.max(1, daysInCurrentMonth - currentDay + 1);
    const remaining = monthlyLimit - monthTotal;
    const percentUsed = Math.round((monthTotal / monthlyLimit) * 100);
    const dailyAllowance = remaining > 0 ? Math.floor(remaining / remainingDays) : 0;
    const zone: 'safe' | 'warning' | 'danger' =
      percentUsed > 100 ? 'danger' : percentUsed > 70 ? 'warning' : 'safe';

    monthLimitStatus = {
      limit: monthlyLimit,
      spent: monthTotal,
      remaining,
      percentUsed,
      remainingDays,
      dailyAllowance,
      zone,
    };
  }

  // Suppress unused variable warning for monthStartKey while keeping semantics clear
  void monthStartKey;

  return {
    today: computeComparison(todayTotal, yesterdayTotal),
    week: computeComparison(weekTotal, prevWeekTotal),
    month: computeComparison(monthTotal, prevMonthTotal),
    topCategory,
    dailyAverageMonth,
    categoryBreakdown,
    last7Days,
    monthLimitStatus,
  };
}
