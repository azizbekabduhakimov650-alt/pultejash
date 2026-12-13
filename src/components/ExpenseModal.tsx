import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Calendar, Plus, X } from 'lucide-react';
import { QUICK_AMOUNTS } from '../constants/categories';
import { Category, Expense } from '../types/expense';
import {
  addDaysToKey,
  formatDigitsInput,
  formatSom,
  getTodayKey,
  parseFormattedAmount,
} from '../utils/format';
import { CategoryIcon } from './CategoryIcon';

interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { amount: number; categoryId: string; date: string; note?: string }) => void;
  categories: Category[];
  editingExpense: Expense | null;
  onOpenAddCategory: () => void;
  newlyCreatedCategoryId?: string | null;
}

export function ExpenseModal({
  isOpen,
  onClose,
  onSave,
  categories,
  editingExpense,
  onOpenAddCategory,
  newlyCreatedCategoryId,
}: ExpenseModalProps) {
  const [amountInput, setAmountInput] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'ovqat');
  const [date, setDate] = useState(getTodayKey());
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const amountRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      if (editingExpense) {
        setAmountInput(formatDigitsInput(String(editingExpense.amount)));
        setCategoryId(editingExpense.categoryId);
        setDate(editingExpense.date);
        setNote(editingExpense.note || '');
      } else {
        setAmountInput('');
        setCategoryId(categories.find((c) => c.id === 'ovqat')?.id || categories[0]?.id || 'boshqa');
        setDate(getTodayKey());
        setNote('');
      }
      setError('');
      setTimeout(() => {
        amountRef.current?.focus();
      }, 120);
    }
  }, [isOpen, editingExpense]);

  useEffect(() => {
    if (newlyCreatedCategoryId && isOpen) {
      setCategoryId(newlyCreatedCategoryId);
    }
  }, [newlyCreatedCategoryId, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatDigitsInput(e.target.value);
    setAmountInput(formatted);
    if (error) setError('');
  };

  const handleQuickAdd = (delta: number) => {
    const current = parseFormattedAmount(amountInput);
    const next = current + delta;
    setAmountInput(formatDigitsInput(String(next)));
    if (error) setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFormattedAmount(amountInput);

    if (!numericAmount || numericAmount <= 0) {
      setError("Iltimos, 0 dan katta xarajat summasini kiriting.");
      amountRef.current?.focus();
      return;
    }

    if (numericAmount > 999_999_999_999) {
      setError("Kiritilgan summa juda katta.");
      amountRef.current?.focus();
      return;
    }

    if (!date) {
      setError("Iltimos, sanani tanlang.");
      return;
    }

    onSave({
      amount: numericAmount,
      categoryId,
      date,
      note: note.trim() ? note.trim() : undefined,
    });
    onClose();
  };

  const todayKey = getTodayKey();
  const yesterdayKey = addDaysToKey(todayKey, -1);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
          />

          <motion.div
            initial={{ y: '100%', opacity: 0.5 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full sm:max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col max-h-[92vh]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="expense-modal-title"
          >
            {/* Mobile drag bar */}
            <div className="pt-3 pb-1 sm:hidden shrink-0">
              <div className="w-10 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto" />
            </div>

            <div className="flex items-center justify-between px-6 pt-3 sm:pt-6 pb-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <h2
                id="expense-modal-title"
                className="text-lg font-semibold text-slate-900 dark:text-slate-100"
              >
                {editingExpense ? 'Xarajatni tahrirlash' : 'Yangi xarajat'}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Yopish"
                className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-y-auto">
              <div className="p-6 space-y-6">
                {/* Amount input */}
                <div>
                  <label
                    htmlFor="expense-amount-input"
                    className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2"
                  >
                    Summa
                  </label>
                  <div
                    className={`flex items-baseline gap-2 px-4 py-3.5 rounded-2xl border bg-slate-50 dark:bg-slate-800/70 transition-all ${
                      error
                        ? 'border-rose-500 ring-2 ring-rose-500/20'
                        : 'border-slate-200 dark:border-slate-700 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/25'
                    }`}
                  >
                    <input
                      ref={amountRef}
                      id="expense-amount-input"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      value={amountInput}
                      onChange={handleAmountChange}
                      placeholder="0"
                      className="w-full bg-transparent text-3xl font-bold font-num tracking-tight text-slate-900 dark:text-white placeholder:text-slate-300 dark:placeholder:text-slate-600 focus:outline-none"
                    />
                    <span className="text-base font-semibold text-slate-400 dark:text-slate-500 shrink-0">
                      so&apos;m
                    </span>
                  </div>

                  {error && (
                    <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
                      {error}
                    </p>
                  )}

                  {/* Quick amount buttons */}
                  <div className="grid grid-cols-4 gap-2 mt-3">
                    {QUICK_AMOUNTS.map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => handleQuickAdd(val)}
                        className="h-10 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 hover:text-emerald-700 dark:hover:text-emerald-300 text-slate-700 dark:text-slate-200 text-xs font-semibold font-num transition-colors active:scale-95 whitespace-nowrap"
                      >
                        +{formatSom(val, false)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Category grid */}
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Kategoriya
                    </span>
                    <button
                      type="button"
                      onClick={onOpenAddCategory}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 py-1 px-2 -mr-2 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Yangi kategoriya</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {categories.map((cat) => {
                      const isSelected = categoryId === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setCategoryId(cat.id)}
                          className={`flex flex-col items-center justify-center gap-1.5 p-2.5 min-h-[72px] rounded-2xl border text-center transition-all active:scale-95 ${
                            isSelected
                              ? 'border-emerald-600 dark:border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 shadow-xs'
                              : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          <div
                            className="w-8 h-8 rounded-xl flex items-center justify-center text-white shrink-0 transition-transform"
                            style={{ backgroundColor: cat.color }}
                          >
                            <CategoryIcon name={cat.icon} className="w-4 h-4" />
                          </div>
                          <span
                            className={`text-[11px] leading-tight font-medium line-clamp-1 max-w-full ${
                              isSelected
                                ? 'text-emerald-900 dark:text-emerald-200 font-semibold'
                                : 'text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {cat.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Date & Note */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="expense-date-input"
                      className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2"
                    >
                      Sana
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="expense-date-input"
                        type="date"
                        value={date}
                        max={todayKey}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full h-11 pl-10 pr-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                      />
                    </div>
                    <div className="flex gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => setDate(todayKey)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                          date === todayKey
                            ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        Bugun
                      </button>
                      <button
                        type="button"
                        onClick={() => setDate(yesterdayKey)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                          date === yesterdayKey
                            ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        Kecha
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="expense-note-input"
                      className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2"
                    >
                      Izoh (ixtiyoriy)
                    </label>
                    <input
                      id="expense-note-input"
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Masalan: Tushlik, metro..."
                      maxLength={80}
                      className="w-full h-11 px-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>

              <div className="p-6 pt-3 pb-6 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 pb-safe">
                <button
                  type="submit"
                  className="w-full h-13 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-base shadow-lg shadow-emerald-600/20 transition-all active:scale-[0.98]"
                >
                  {editingExpense ? "O'zgarishlarni saqlash" : "Xarajatni saqlash"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
