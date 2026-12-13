import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Moon,
  Plus,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { BackupPayload, Category, Expense, ThemeMode } from '../types/expense';
import { formatSom, getTodayKey } from '../utils/format';
import { parseBackupFile } from '../utils/storage';
import { CategoryIcon } from './CategoryIcon';

interface BackupViewProps {
  expenses: Expense[];
  customCategories: Category[];
  monthlyLimit: number | null;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenLimitModal: () => void;
  onOpenAddCategory: () => void;
  onDeleteCustomCategory: (categoryId: string) => void;
  onRestoreBackup: (payload: BackupPayload) => void;
  onClearAllData: () => void;
}

export function BackupView({
  expenses,
  customCategories,
  monthlyLimit,
  theme,
  onToggleTheme,
  onOpenLimitModal,
  onOpenAddCategory,
  onDeleteCustomCategory,
  onRestoreBackup,
  onClearAllData,
}: BackupViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [pendingRestore, setPendingRestore] = useState<BackupPayload | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const handleDownloadBackup = () => {
    const payload: BackupPayload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      expenses,
      customCategories,
      monthlyLimit,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sarf-zaxira-${getTodayKey()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setFeedback({
      type: 'success',
      text: `Zaxira fayli yuklab olindi (${expenses.length} ta xarajat).`,
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const result = parseBackupFile(text);
      if (!result.ok) {
        setFeedback({ type: 'error', text: result.error });
        setPendingRestore(null);
        return;
      }
      setFeedback(null);
      setPendingRestore(result.payload);
    } catch {
      setFeedback({
        type: 'error',
        text: "Faylni o'qishda xatolik yuz berdi.",
      });
    }
  };

  const confirmRestore = () => {
    if (!pendingRestore) return;
    onRestoreBackup(pendingRestore);
    setFeedback({
      type: 'success',
      text: `Ma'lumotlar muvaffaqiyatli tiklandi: ${pendingRestore.expenses.length} ta xarajat.`,
    });
    setPendingRestore(null);
  };

  return (
    <div className="space-y-5 max-w-3xl">
      {/* Feedback banner */}
      {feedback && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex items-center gap-3 p-4 rounded-2xl border text-sm font-medium ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </motion.div>
      )}

      {/* Backup & Restore Card */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">
            Zaxira nusxa (JSON)
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Barcha ma&apos;lumotlaringiz faqat brauzeringizda saqlanadi. Boshqa qurilmaga
            ko&apos;chirish yoki saqlab qo&apos;yish uchun JSON faylga yuklab oling.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="h-12 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98]"
          >
            <Download className="w-4 h-4" />
            <span>Yuklab olish (JSON)</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-12 px-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            <Upload className="w-4 h-4" />
            <span>Fayldan qayta tiklash</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {pendingRestore && (
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 space-y-3">
            <div className="text-sm text-amber-900 dark:text-amber-200">
              <p className="font-semibold mb-1">Zaxira fayli topildi</p>
              <p className="text-xs sm:text-sm">
                Faylda <span className="font-bold font-num">{pendingRestore.expenses.length}</span> ta
                xarajat va{' '}
                <span className="font-bold font-num">{pendingRestore.customCategories.length}</span>{' '}
                ta maxsus kategoriya bor. Joriy ma&apos;lumotlar ushbu zaxira bilan
                almashtirilsinmi?
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={confirmRestore}
                className="h-10 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
              >
                Ha, qayta tiklash
              </button>
              <button
                type="button"
                onClick={() => setPendingRestore(null)}
                className="h-10 px-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold"
              >
                Bekor qilish
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Custom Categories Card */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Maxsus kategoriyalar
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              O&apos;zingiz qo&apos;shgan qo&apos;shimcha kategoriyalar
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAddCategory}
            className="h-10 px-4 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Qo&apos;shish</span>
          </button>
        </div>

        {customCategories.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 py-2">
            Hali maxsus kategoriya qo&apos;shilmagan. 10 ta asosiy kategoriya doim mavjud.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden">
            {customCategories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between px-4 py-3 bg-slate-50/50 dark:bg-slate-800/30"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-white"
                    style={{ backgroundColor: cat.color }}
                  >
                    <CategoryIcon name={cat.icon} className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {cat.name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteCustomCategory(cat.id)}
                  aria-label={`${cat.name} kategoriyasini o'chirish`}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Preferences & Danger Zone */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs divide-y divide-slate-100 dark:divide-slate-800">
        <div className="flex items-center justify-between gap-4 pb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Ko&apos;rinish rejimi
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {theme === 'dark' ? "Qorong'i rejim yoqilgan" : "Yorug' rejim yoqilgan"}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2 transition-colors"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span>Yorug&apos; rejim</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-slate-600" />
                <span>Qorong&apos;i rejim</span>
              </>
            )}
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 py-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Oylik limit
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-num">
              {monthlyLimit ? formatSom(monthlyLimit) : 'Belgilanmagan'}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenLimitModal}
            className="h-10 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            {monthlyLimit ? "O'zgartirish" : 'Belgilash'}
          </button>
        </div>

        <div className="pt-4">
          {!confirmClearAll ? (
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-rose-600 dark:text-rose-400">
                  Barcha ma&apos;lumotlarni o&apos;chirish
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Brauzerdagi barcha xarajat va sozlamalarni tozalash
                </p>
              </div>
              <button
                type="button"
                disabled={expenses.length === 0 && customCategories.length === 0 && !monthlyLimit}
                onClick={() => setConfirmClearAll(true)}
                className="h-10 px-4 rounded-xl border border-rose-200 dark:border-rose-900/60 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                Tozalash
              </button>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 space-y-3">
              <p className="text-xs sm:text-sm font-medium text-rose-800 dark:text-rose-200">
                Rostdan ham barcha xarajatlarni o&apos;chirmoqchimisiz? Bu amalni ortga
                qaytarib bo&apos;lmaydi.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearAllData();
                    setConfirmClearAll(false);
                    setFeedback({
                      type: 'success',
                      text: "Barcha ma'lumotlar tozalandi.",
                    });
                  }}
                  className="h-9 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors"
                >
                  Ha, hammasini o&apos;chirish
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="h-9 px-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold"
                >
                  Bekor qilish
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
