import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { CUSTOM_COLOR_OPTIONS, CUSTOM_ICON_OPTIONS } from '../constants/categories';
import { Category, CategoryIconName } from '../types/expense';
import { CategoryIcon } from './CategoryIcon';

interface AddCategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (category: Category) => void;
  existingNames: string[];
}

export function AddCategoryModal({
  isOpen,
  onClose,
  onSave,
  existingNames,
}: AddCategoryModalProps) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState<CategoryIconName>('ShoppingBag');
  const [color, setColor] = useState<string>(CUSTOM_COLOR_OPTIONS[0]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName('');
      setIcon('ShoppingBag');
      setColor(CUSTOM_COLOR_OPTIONS[0]);
      setError('');
    }
  }, [isOpen]);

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
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Kategoriya nomini kiriting.");
      return;
    }
    if (trimmed.length > 24) {
      setError("Nom 24 ta belgidan oshmasligi kerak.");
      return;
    }
    const duplicate = existingNames.some(
      (n) => n.trim().toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) {
      setError("Bunday nomli kategoriya allaqachon mavjud.");
      return;
    }

    const newCategory: Category = {
      id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed,
      icon,
      color,
      isCustom: true,
    };
    onSave(newCategory);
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
            className="relative z-10 w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 max-h-[90vh] overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-category-title"
          >
            <div className="w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto mb-4 sm:hidden" />

            <div className="flex items-center justify-between mb-5">
              <h2
                id="add-category-title"
                className="text-lg font-semibold text-slate-900 dark:text-slate-100"
              >
                Yangi kategoriya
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
                  htmlFor="category-name-input"
                  className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2"
                >
                  Kategoriya nomi
                </label>
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 text-white shadow-xs"
                    style={{ backgroundColor: color }}
                  >
                    <CategoryIcon name={icon} className="w-6 h-6" />
                  </div>
                  <input
                    id="category-name-input"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Masalan: Qahvaxona"
                    maxLength={24}
                    autoFocus
                    className="w-full h-12 px-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 transition-all"
                  />
                </div>
                {error && (
                  <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {error}
                  </p>
                )}
              </div>

              <div>
                <span className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2.5">
                  Ikonka tanlang
                </span>
                <div className="grid grid-cols-5 gap-2">
                  {CUSTOM_ICON_OPTIONS.map((item) => {
                    const selected = icon === item.name;
                    return (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => setIcon(item.name)}
                        title={item.label}
                        className={`h-11 rounded-xl flex items-center justify-center border transition-all active:scale-95 ${
                          selected
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-500'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <CategoryIcon name={item.name} className="w-5 h-5" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2.5">
                  Rang tanlang
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {CUSTOM_COLOR_OPTIONS.map((c) => {
                    const selected = color === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setColor(c)}
                        aria-label={`Rang ${c}`}
                        className={`w-9 h-9 rounded-full transition-transform active:scale-90 ${
                          selected
                            ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-900 scale-110'
                            : 'hover:scale-105'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 h-12 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors active:scale-[0.98]"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="flex-1 h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition-all active:scale-[0.98]"
                >
                  Qo&apos;shish
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
