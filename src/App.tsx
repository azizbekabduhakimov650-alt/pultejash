import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  Archive,
  LayoutGrid,
  Moon,
  Plus,
  ReceiptText,
  RotateCcw,
  Sun,
  Wallet,
  X,
} from 'lucide-react';
import { AddCategoryModal } from './components/AddCategoryModal';
import { BackupView } from './components/BackupView';
import { DashboardView } from './components/DashboardView';
import { ExpenseModal } from './components/ExpenseModal';
import { HistoryView } from './components/HistoryView';
import { MonthlyLimitModal } from './components/MonthlyLimitModal';
import { DEFAULT_CATEGORIES } from './constants/categories';
import { ActiveTab, BackupPayload, Category, Expense, ThemeMode } from './types/expense';
import { formatSom } from './utils/format';
import {
  loadCustomCategories,
  loadExpenses,
  loadMonthlyLimit,
  loadTheme,
  saveCustomCategories,
  saveExpenses,
  saveMonthlyLimit,
  saveTheme,
} from './utils/storage';

interface UndoState {
  expense: Expense;
  timerId: number;
}

export default function App() {
  const [expenses, setExpenses] = useState<Expense[]>(() => loadExpenses());
  const [customCategories, setCustomCategories] = useState<Category[]>(() =>
    loadCustomCategories()
  );
  const [monthlyLimit, setMonthlyLimit] = useState<number | null>(() => loadMonthlyLimit());
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  // Modals
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isLimitModalOpen, setIsLimitModalOpen] = useState(false);
  const [newlyCreatedCategoryId, setNewlyCreatedCategoryId] = useState<string | null>(null);

  // Undo toast after delete
  const [undoState, setUndoState] = useState<UndoState | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  const allCategories = useMemo(
    () => [...DEFAULT_CATEGORIES, ...customCategories],
    [customCategories]
  );

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // Persist data changes
  useEffect(() => {
    saveExpenses(expenses);
  }, [expenses]);

  useEffect(() => {
    saveCustomCategories(customCategories);
  }, [customCategories]);

  useEffect(() => {
    saveMonthlyLimit(monthlyLimit);
  }, [monthlyLimit]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const openNewExpenseModal = useCallback(() => {
    setEditingExpense(null);
    setNewlyCreatedCategoryId(null);
    setIsExpenseModalOpen(true);
  }, []);

  const openEditExpenseModal = useCallback((expense: Expense) => {
    setEditingExpense(expense);
    setNewlyCreatedCategoryId(null);
    setIsExpenseModalOpen(true);
  }, []);

  const handleSaveExpense = useCallback(
    (data: { amount: number; categoryId: string; date: string; note?: string }) => {
      if (editingExpense) {
        setExpenses((prev) =>
          prev.map((item) =>
            item.id === editingExpense.id
              ? {
                  ...item,
                  amount: data.amount,
                  categoryId: data.categoryId,
                  date: data.date,
                  note: data.note,
                  updatedAt: Date.now(),
                }
              : item
          )
        );
      } else {
        const newExpense: Expense = {
          id: `exp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          amount: data.amount,
          categoryId: data.categoryId,
          date: data.date,
          note: data.note,
          createdAt: Date.now(),
        };
        setExpenses((prev) => [newExpense, ...prev]);
      }
    },
    [editingExpense]
  );

  const handleDeleteExpense = useCallback((expense: Expense) => {
    setExpenses((prev) => prev.filter((item) => item.id !== expense.id));

    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
    }

    const timerId = window.setTimeout(() => {
      setUndoState(null);
      undoTimerRef.current = null;
    }, 5500);

    undoTimerRef.current = timerId;
    setUndoState({ expense, timerId });
  }, []);

  const handleUndoDelete = useCallback(() => {
    if (!undoState) return;
    window.clearTimeout(undoState.timerId);
    undoTimerRef.current = null;
    const restored = undoState.expense;
    setExpenses((prev) => {
      if (prev.some((item) => item.id === restored.id)) return prev;
      return [restored, ...prev];
    });
    setUndoState(null);
  }, [undoState]);

  const dismissUndo = useCallback(() => {
    if (undoState) {
      window.clearTimeout(undoState.timerId);
      undoTimerRef.current = null;
      setUndoState(null);
    }
  }, [undoState]);

  const handleSaveCustomCategory = useCallback((category: Category) => {
    setCustomCategories((prev) => [...prev, category]);
    setNewlyCreatedCategoryId(category.id);
  }, []);

  const handleDeleteCustomCategory = useCallback((categoryId: string) => {
    setCustomCategories((prev) => prev.filter((c) => c.id !== categoryId));
    setExpenses((prev) =>
      prev.map((exp) =>
        exp.categoryId === categoryId ? { ...exp, categoryId: 'boshqa' } : exp
      )
    );
  }, []);

  const handleRestoreBackup = useCallback((payload: BackupPayload) => {
    setExpenses(payload.expenses);
    setCustomCategories(payload.customCategories);
    setMonthlyLimit(payload.monthlyLimit);
  }, []);

  const handleClearAllData = useCallback(() => {
    setExpenses([]);
    setCustomCategories([]);
    setMonthlyLimit(null);
    dismissUndo();
  }, [dismissUndo]);

  const pageMeta: Record<ActiveTab, { title: string; subtitle: string }> = {
    dashboard: {
      title: 'Bosh sahifa',
      subtitle: 'Xarajatlar statistikasi va oylik nazorat',
    },
    history: {
      title: 'Tarix',
      subtitle: "Kunlar bo'yicha barcha xarajatlar",
    },
    backup: {
      title: 'Zaxira va sozlamalar',
      subtitle: "JSON nusxa olish, kategoriyalar va ko'rinish",
    },
  };

  const navItems: {
    id: ActiveTab;
    label: string;
    icon: typeof LayoutGrid;
  }[] = [
    { id: 'dashboard', label: 'Bosh sahifa', icon: LayoutGrid },
    { id: 'history', label: 'Tarix', icon: ReceiptText },
    { id: 'backup', label: 'Zaxira', icon: Archive },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col md:flex-row">
        {/* Desktop Sidebar */}
        <aside className="hidden md:flex md:flex-col md:w-64 lg:w-72 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 sticky top-0 h-screen p-5 justify-between">
          <div className="space-y-6">
            {/* Brand */}
            <div className="flex items-center gap-3 px-2 pt-1">
              <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-sm shadow-emerald-600/20">
                <Wallet className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                Sarf
              </span>
            </div>

            {/* Primary Add Button */}
            <button
              type="button"
              onClick={openNewExpenseModal}
              className="w-full h-12 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all active:scale-[0.98]"
            >
              <Plus className="w-5 h-5" strokeWidth={2.5} />
              <span>Xarajat qo&apos;shish</span>
            </button>

            {/* Navigation */}
            <nav className="space-y-1.5" aria-label="Asosiy menyu">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full h-11 px-3.5 rounded-xl flex items-center gap-3 text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/70 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Theme Switcher */}
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full h-11 px-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-medium flex items-center justify-between transition-colors"
          >
            <span className="flex items-center gap-2.5">
              {theme === 'dark' ? (
                <Moon className="w-4 h-4 text-slate-300" />
              ) : (
                <Sun className="w-4 h-4 text-amber-500" />
              )}
              <span>{theme === 'dark' ? "Qorong'i rejim" : "Yorug' rejim"}</span>
            </span>
          </button>
        </aside>

        {/* Mobile Sticky Top Header (48px) */}
        <header className="md:hidden sticky top-0 z-30 h-12 px-4 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
            <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
              Sarf
            </span>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? "Yorug' rejimga o'tish" : "Qorong'i rejimga o'tish"}
            className="min-h-[40px] min-w-[40px] -mr-1.5 flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5 text-amber-400" />
            ) : (
              <Moon className="w-5 h-5" />
            )}
          </button>
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 min-w-0 pb-24 md:pb-12">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {pageMeta[activeTab].title}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  {pageMeta[activeTab].subtitle}
                </p>
              </div>
            </div>

            {activeTab === 'dashboard' && (
              <DashboardView
                expenses={expenses}
                categories={allCategories}
                monthlyLimit={monthlyLimit}
                theme={theme}
                onOpenAddExpense={openNewExpenseModal}
                onOpenLimitModal={() => setIsLimitModalOpen(true)}
                onNavigateHistory={() => setActiveTab('history')}
              />
            )}

            {activeTab === 'history' && (
              <HistoryView
                expenses={expenses}
                categories={allCategories}
                onEditExpense={openEditExpenseModal}
                onDeleteExpense={handleDeleteExpense}
                onOpenAddExpense={openNewExpenseModal}
              />
            )}

            {activeTab === 'backup' && (
              <BackupView
                expenses={expenses}
                customCategories={customCategories}
                monthlyLimit={monthlyLimit}
                theme={theme}
                onToggleTheme={toggleTheme}
                onOpenLimitModal={() => setIsLimitModalOpen(true)}
                onOpenAddCategory={() => setIsCategoryModalOpen(true)}
                onDeleteCustomCategory={handleDeleteCustomCategory}
                onRestoreBackup={handleRestoreBackup}
                onClearAllData={handleClearAllData}
              />
            )}
          </div>
        </main>

        {/* Always-visible big "+" floating button on Desktop */}
        <button
          type="button"
          onClick={openNewExpenseModal}
          aria-label="Yangi xarajat qo'shish"
          title="Xarajat qo'shish"
          className="hidden md:flex fixed bottom-7 right-7 z-30 w-14 h-14 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white items-center justify-center shadow-xl shadow-emerald-600/30 transition-transform hover:scale-105 active:scale-95"
        >
          <Plus className="w-7 h-7" strokeWidth={2.5} />
        </button>

        {/* Mobile Fixed Bottom Navigation Bar with Integrated Big "+" Button (60px height) */}
        <nav
          aria-label="Mobil menyu"
          className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800 pb-safe"
        >
          <div className="grid grid-cols-4 items-center h-[60px] px-2">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className={`flex flex-col items-center justify-center h-full gap-0.5 transition-colors ${
                activeTab === 'dashboard'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <LayoutGrid className="w-5 h-5" strokeWidth={activeTab === 'dashboard' ? 2.25 : 1.75} />
              <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
                Bosh sahifa
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`flex flex-col items-center justify-center h-full gap-0.5 transition-colors ${
                activeTab === 'history'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <ReceiptText className="w-5 h-5" strokeWidth={activeTab === 'history' ? 2.25 : 1.75} />
              <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
                Tarix
              </span>
            </button>

            {/* Always visible big "+" button */}
            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={openNewExpenseModal}
                aria-label="Yangi xarajat qo'shish"
                className="w-12 h-11 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-md shadow-emerald-600/30 active:scale-95 transition-transform"
              >
                <Plus className="w-6 h-6" strokeWidth={2.5} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('backup')}
              className={`flex flex-col items-center justify-center h-full gap-0.5 transition-colors ${
                activeTab === 'backup'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Archive className="w-5 h-5" strokeWidth={activeTab === 'backup' ? 2.25 : 1.75} />
              <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
                Zaxira
              </span>
            </button>
          </div>
        </nav>

        {/* Undo Toast for Deleted Expense */}
        <AnimatePresence>
          {undoState && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="fixed bottom-20 md:bottom-7 left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:min-w-[340px] z-40 bg-slate-900 dark:bg-slate-800 text-white px-4 py-3 rounded-2xl shadow-xl border border-slate-700/60 flex items-center justify-between gap-3"
              role="status"
            >
              <div className="text-xs sm:text-sm">
                <span className="font-medium">Xarajat o&apos;chirildi</span>
                <span className="text-slate-400 ml-1.5 font-num">
                  ({formatSom(undoState.expense.amount)})
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleUndoDelete}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs transition-colors active:scale-95"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Bekor qilish</span>
                </button>
                <button
                  type="button"
                  onClick={dismissUndo}
                  aria-label="Xabarni yopish"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Modals */}
        <ExpenseModal
          isOpen={isExpenseModalOpen}
          onClose={() => {
            setIsExpenseModalOpen(false);
            setEditingExpense(null);
          }}
          onSave={handleSaveExpense}
          categories={allCategories}
          editingExpense={editingExpense}
          onOpenAddCategory={() => setIsCategoryModalOpen(true)}
          newlyCreatedCategoryId={newlyCreatedCategoryId}
        />

        <AddCategoryModal
          isOpen={isCategoryModalOpen}
          onClose={() => setIsCategoryModalOpen(false)}
          onSave={handleSaveCustomCategory}
          existingNames={allCategories.map((c) => c.name)}
        />

        <MonthlyLimitModal
          isOpen={isLimitModalOpen}
          onClose={() => setIsLimitModalOpen(false)}
          currentLimit={monthlyLimit}
          onSave={setMonthlyLimit}
        />
      </div>
    </MotionConfig>
  );
}
