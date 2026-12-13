import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  Pencil,
  Plus,
  ReceiptText,
  Trash2,
} from 'lucide-react';
import { Category, Expense, HistoryPeriodFilter } from '../types/expense';
import {
  addDaysToKey,
  formatSom,
  formatUzbekDayHeader,
  formatUzbekMonthLabel,
  getLocalMonthKey,
  getMondayDate,
  getTodayKey,
  toLocalDateKey,
} from '../utils/format';
import { CategoryIcon } from './CategoryIcon';

interface HistoryViewProps {
  expenses: Expense[];
  categories: Category[];
  onEditExpense: (expense: Expense) => void;
  onDeleteExpense: (expense: Expense) => void;
  onOpenAddExpense: () => void;
}

interface DayGroup {
  dateKey: string;
  items: Expense[];
  total: number;
}

function shiftMonthKey(monthKey: string, delta: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(y, m - 1 + delta, 1);
  return getLocalMonthKey(dt);
}

export function HistoryView({
  expenses,
  categories,
  onEditExpense,
  onDeleteExpense,
  onOpenAddExpense,
}: HistoryViewProps) {
  const [period, setPeriod] = useState<HistoryPeriodFilter>('month');
  const [selectedDay, setSelectedDay] = useState<string>(getTodayKey());
  const [selectedMonth, setSelectedMonth] = useState<string>(getLocalMonthKey());
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');

  const todayKey = getTodayKey();
  const currentMonthKey = getLocalMonthKey();

  const categoryMap = useMemo(
    () => new Map<string, Category>(categories.map((c) => [c.id, c])),
    [categories]
  );
  const fallbackCategory = categories.find((c) => c.id === 'boshqa') || categories[0];

  // Collect available months from expenses + current month for quick dropdown jump
  const availableMonths = useMemo(() => {
    const set = new Set<string>([currentMonthKey, selectedMonth]);
    for (const exp of expenses) {
      set.add(exp.date.slice(0, 7));
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [expenses, currentMonthKey, selectedMonth]);

  const filteredExpenses = useMemo(() => {
    const now = new Date();
    const mondayKey = toLocalDateKey(getMondayDate(now));

    return expenses.filter((exp) => {
      if (selectedCategoryId !== 'all' && exp.categoryId !== selectedCategoryId) {
        return false;
      }

      if (period === 'day') {
        return exp.date === selectedDay;
      }
      if (period === 'week') {
        return exp.date >= mondayKey && exp.date <= todayKey;
      }
      if (period === 'month') {
        return exp.date.startsWith(selectedMonth);
      }
      return true;
    });
  }, [expenses, period, selectedDay, selectedMonth, selectedCategoryId, todayKey]);

  const groupedDays: DayGroup[] = useMemo(() => {
    const map = new Map<string, Expense[]>();
    for (const exp of filteredExpenses) {
      const list = map.get(exp.date) || [];
      list.push(exp);
      map.set(exp.date, list);
    }

    return Array.from(map.entries())
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([dateKey, items]) => {
        const sortedItems = [...items].sort((a, b) => b.createdAt - a.createdAt);
        const total = sortedItems.reduce((sum, item) => sum + item.amount, 0);
        return { dateKey, items: sortedItems, total };
      });
  }, [filteredExpenses]);

  const filteredTotal = useMemo(
    () => filteredExpenses.reduce((sum, item) => sum + item.amount, 0),
    [filteredExpenses]
  );

  if (expenses.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center justify-center text-center py-16 px-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs"
      >
        <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-4">
          <ReceiptText className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
          Xarajatlar tarixi bo&apos;sh
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-6">
          Qo&apos;shilgan barcha xarajatlar kunlar bo&apos;yicha jamlanib shu sahifada ko&apos;rinadi.
        </p>
        <button
          type="button"
          onClick={onOpenAddExpense}
          className="inline-flex items-center gap-2 h-12 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-lg shadow-emerald-600/20 transition-all active:scale-[0.98]"
        >
          <Plus className="w-5 h-5" />
          <span>Birinchi xarajatni qo&apos;shing</span>
        </button>
      </motion.div>
    );
  }

  const periodTabs: { id: HistoryPeriodFilter; label: string }[] = [
    { id: 'day', label: 'Kun' },
    { id: 'week', label: 'Hafta' },
    { id: 'month', label: 'Oy' },
    { id: 'all', label: 'Barchasi' },
  ];

  const resetFilters = () => {
    setPeriod('all');
    setSelectedCategoryId('all');
    setSelectedDay(todayKey);
    setSelectedMonth(currentMonthKey);
  };

  return (
    <div className="space-y-5">
      {/* Filter Controls Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Period Segmented Tabs */}
          <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/90">
            {periodTabs.map((tab) => {
              const active = period === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPeriod(tab.id)}
                  className={`h-9 px-3 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Category Dropdown */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 md:w-56">
              <Filter className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                aria-label="Kategoriya bo'yicha filtr"
                value={selectedCategoryId}
                onChange={(e) => setSelectedCategoryId(e.target.value)}
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
              >
                <option value="all">Barcha kategoriyalar</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Sub-controls for Day or Month browsing */}
        {period === 'month' && (
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setSelectedMonth((m) => shiftMonthKey(m, -1))}
              aria-label="Oldingi oy"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors active:scale-95"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <select
              aria-label="Oyni tanlash"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="h-9 px-3 rounded-xl bg-transparent hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none cursor-pointer text-center"
            >
              {availableMonths.map((m) => (
                <option key={m} value={m} className="bg-white dark:bg-slate-900">
                  {formatUzbekMonthLabel(m)}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setSelectedMonth((m) => shiftMonthKey(m, 1))}
              disabled={selectedMonth >= currentMonthKey}
              aria-label="Keyingi oy"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition-colors active:scale-95"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {period === 'day' && (
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setSelectedDay((d) => addDaysToKey(d, -1))}
              aria-label="Oldingi kun"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors active:scale-95"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <input
                type="date"
                aria-label="Kunni tanlash"
                value={selectedDay}
                max={todayKey}
                onChange={(e) => e.target.value && setSelectedDay(e.target.value)}
                className="h-9 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              />
              {selectedDay !== todayKey && (
                <button
                  type="button"
                  onClick={() => setSelectedDay(todayKey)}
                  className="h-9 px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-semibold"
                >
                  Bugun
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSelectedDay((d) => addDaysToKey(d, 1))}
              disabled={selectedDay >= todayKey}
              aria-label="Keyingi kun"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition-colors active:scale-95"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Filtered Total Summary Line */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs sm:text-sm">
          <span className="text-slate-500 dark:text-slate-400">
            Topildi: <span className="font-semibold text-slate-800 dark:text-slate-200 font-num">{filteredExpenses.length}</span> ta xarajat
          </span>
          <span className="font-bold font-num text-slate-900 dark:text-white">
            Jami: {formatSom(filteredTotal)}
          </span>
        </div>
      </div>

      {/* Grouped Days List */}
      {groupedDays.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 py-12 px-6 text-center shadow-xs">
          <p className="text-base font-semibold text-slate-900 dark:text-white mb-1">
            Tanlangan davrda xarajatlar topilmadi
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
            Boshqa davr yoki kategoriyani tanlab ko&apos;ring.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="h-10 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors"
          >
            Barcha xarajatlarni ko&apos;rsatish
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence initial={false}>
            {groupedDays.map((group) => (
              <motion.section
                key={group.dateKey}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden"
              >
                {/* Day Header */}
                <div className="flex items-center justify-between gap-3 px-5 py-3.5 bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {formatUzbekDayHeader(group.dateKey)}
                  </h3>
                  <span className="text-xs sm:text-sm font-bold font-num text-slate-900 dark:text-white">
                    {formatSom(group.total)}
                  </span>
                </div>

                {/* Items */}
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {group.items.map((item) => {
                    const cat = categoryMap.get(item.categoryId) || fallbackCategory;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                      >
                        <div className="flex items-center gap-3.5 min-w-0 flex-1">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 shadow-xs"
                            style={{ backgroundColor: cat.color }}
                          >
                            <CategoryIcon name={cat.icon} className="w-5 h-5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                              {cat.name}
                            </p>
                            {item.note && (
                              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                {item.note}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                          <span className="text-sm sm:text-base font-bold font-num text-slate-900 dark:text-white mr-1">
                            {formatSom(item.amount)}
                          </span>

                          <button
                            type="button"
                            onClick={() => onEditExpense(item)}
                            aria-label="Xarajatni tahrirlash"
                            title="Tahrirlash"
                            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors active:scale-95"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeleteExpense(item)}
                            aria-label="Xarajatni o'chirish"
                            title="O'chirish"
                            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors active:scale-95"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.section>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
