import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Trash2, X } from 'lucide-react';
import { formatDigitsInput, parseFormattedAmount } from '../utils/format';

interface MonthlyLimitModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLimit: number | null;
  onSave: (limit: number | null) => void;
}

const PRESET_LIMITS = [1_000_000, 3_000_000, 5_000_000, 10_000_000];

export function MonthlyLimitModal({
  isOpen,
  onClose,
  currentLimit,
  onSave,
}: MonthlyLimitModalProps) {
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setInput(currentLimit ? formatDigitsInput(String(currentLimit)) : '');
      setError('');
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, currentLimit]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = parseFormattedAmount(input);
    if (!numeric || numeric <= 0) {
      setError("Iltimos, 0 dan katta oylik limit kiriting.");
      inputRef.current?.focus();
      return;
    }
    onSave(numeric);
    onClose();
  };

  const handleClear = () => {
    onSave(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
          />

          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="limit-modal-title"
          >
            <div className="w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto mb-4 sm:hidden" />

            <div className="flex items-center justify-between mb-5">
              <h2
                id="limit-modal-title"
                className="text-lg font-semibold text-slate-900 dark:text-slate-100"
              >
                Oylik limitni sozlash
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Yopish"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="monthly-limit-input"
                  className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-2"
                >
                  Bir oylik maksimal xarajat
                </label>
                <div
                  className={`flex items-baseline gap-2 px-4 py-3 rounded-2xl border bg-slate-50 dark:bg-slate-800/70 transition-all ${
                    error
                      ? 'border-rose-500 ring-2 ring-rose-500/20'
                      : 'border-slate-200 dark:border-slate-700 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/25'
                  }`}
                >
                  <input
                    ref={inputRef}
                    id="monthly-limit-input"
                    type="text"
                    inputMode="numeric"
                    value={input}
                    onChange={(e) => {
                      setInput(formatDigitsInput(e.target.value));
                      if (error) setError('');
                    }}
                    placeholder="3 000 000"
                    className="w-full bg-transparent text-2xl font-bold font-num text-slate-900 dark:text-white placeholder:text-slate-300 dark:placeholder:text-slate-600 focus:outline-none"
                  />
                  <span className="text-sm font-semibold text-slate-400 dark:text-slate-500 shrink-0">
                    so&apos;m
                  </span>
                </div>
                {error && (
                  <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {error}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-2 mt-3">
                  {PRESET_LIMITS.map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        setInput(formatDigitsInput(String(val)));
                        setError('');
                      }}
                      className="h-10 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 hover:text-emerald-700 dark:hover:text-emerald-300 text-slate-700 dark:text-slate-200 text-xs font-semibold font-num transition-colors active:scale-95"
                    >
                      {formatDigitsInput(String(val))} so&apos;m
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-1">
                {currentLimit !== null && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="h-12 px-4 rounded-xl border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors active:scale-[0.98]"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>O&apos;chirish</span>
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-all active:scale-[0.98]"
                >
                  Limitni saqlash
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
