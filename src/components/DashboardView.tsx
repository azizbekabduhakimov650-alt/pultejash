import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Minus,
  Pencil,
  Plus,
  ShieldAlert,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Category, Expense, ThemeMode } from '../types/expense';
import { computeDashboardMetrics, PeriodComparison } from '../utils/analytics';
import { formatSom, formatUzbekMonthLabel, getLocalMonthKey } from '../utils/format';
import { AnimatedNumber } from './AnimatedNumber';
import { CategoryIcon } from './CategoryIcon';

interface DashboardViewProps {
  expenses: Expense[];
  categories: Category[];
  monthlyLimit: number | null;
  theme: ThemeMode;
  onOpenAddExpense: () => void;
  onOpenLimitModal: () => void;
  onNavigateHistory: () => void;
}

function ComparisonIndicator({
  comparison,
  previousLabel,
}: {
  comparison: PeriodComparison;
  previousLabel: string;
}) {
  const { direction, percentChange, previous } = comparison;

  if (previous === 0 && comparison.current === 0) {
    return (
      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
        <Minus className="w-3.5 h-3.5 shrink-0" />
        <span>{previousLabel}: 0 so&apos;m</span>
      </div>
    );
  }

  if (percentChange === null) {
    return (
      <div className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400 font-medium">
        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
        <span>
          {previousLabel}: 0 so&apos;m edi
        </span>
      </div>
    );
  }

  if (direction === 'flat') {
    return (
      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
        <Minus className="w-3.5 h-3.5 shrink-0" />
        <span>
          0% · {previousLabel}: <span className="font-num">{formatSom(previous)}</span>
        </span>
      </div>
    );
  }

  const isUp = direction === 'up';
  const colorClass = isUp
    ? 'text-rose-600 dark:text-rose-400'
    : 'text-emerald-600 dark:text-emerald-400';
  const Icon = isUp ? ArrowUpRight : ArrowDownRight;
  const absPct = Math.abs(percentChange);

  return (
    <div className="space-y-0.5">
      <div className={`flex items-center gap-1 text-xs font-semibold ${colorClass}`}>
        <Icon className="w-3.5 h-3.5 shrink-0" />
        <span className="font-num">
          {isUp ? `+${absPct}% ko'paydi` : `-${absPct}% kamaydi`}
        </span>
      </div>
      <p className="text-[11px] text-slate-500 dark:text-slate-400 font-num">
        {previousLabel}: {formatSom(previous)}
      </p>
    </div>
  );
}

function CustomBarTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: { fullDateLabel: string; total: number; isToday: boolean } }>;
}) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0].payload;
  return (
    <div className="rounded-xl bg-slate-900 dark:bg-slate-800 text-white px-3 py-2 shadow-lg border border-slate-700/60 text-xs">
      <div className="text-slate-300 mb-0.5">
        {data.isToday ? `Bugun (${data.fullDateLabel})` : data.fullDateLabel}
      </div>
      <div className="font-semibold font-num text-sm">{formatSom(data.total)}</div>
    </div>
  );
}

function CustomPieTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: { name: string; total: number; percentage: number } }>;
}) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl bg-slate-900 dark:bg-slate-800 text-white px-3 py-2 shadow-lg border border-slate-700/60 text-xs">
      <div className="text-slate-300 mb-0.5">{item.name}</div>
      <div className="font-semibold font-num text-sm">
        {formatSom(item.total)} ({item.percentage}%)
      </div>
    </div>
  );
}

export function DashboardView({
  expenses,
  categories,
  monthlyLimit,
  theme,
  onOpenAddExpense,
  onOpenLimitModal,
  onNavigateHistory,
}: DashboardViewProps) {
  const metrics = useMemo(
    () => computeDashboardMetrics(expenses, categories, monthlyLimit),
    [expenses, categories, monthlyLimit]
  );

  const currentMonthLabel = formatUzbekMonthLabel(getLocalMonthKey());

  if (expenses.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center justify-center text-center py-14 sm:py-20 px-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs"
      >
        <div className="w-20 h-20 rounded-3xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-900/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-6">
          <Wallet className="w-10 h-10" strokeWidth={1.75} />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mb-2 max-w-md text-balance">
          Xarajatlaringizni nazorat qilishni boshlang
        </h2>
        <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 max-w-md mb-8 leading-relaxed">
          Hozircha hech qanday xarajat kiritilmagan. Birinchi xarajatingizni qo&apos;shing va
          kunlik, haftalik hamda oylik statistikani shu yerda kuzating.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={onOpenAddExpense}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-12 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-lg shadow-emerald-600/20 transition-all active:scale-[0.98]"
          >
            <Plus className="w-5 h-5" />
            <span>Birinchi xarajatni qo&apos;shing</span>
          </button>
          <button
            type="button"
            onClick={onOpenLimitModal}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-12 px-5 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium text-sm transition-colors active:scale-[0.98]"
          >
            <span>Oylik limit belgilash</span>
          </button>
        </div>
      </motion.div>
    );
  }

  const axisTickColor = theme === 'dark' ? '#94A3B8' : '#64748B';
  const gridStrokeColor = theme === 'dark' ? '#1E293B' : '#F1F5F9';

  const summaryCards = [
    {
      title: 'Bugun',
      comparison: metrics.today,
      previousLabel: 'Kecha',
    },
    {
      title: 'Shu hafta',
      comparison: metrics.week,
      previousLabel: "O'tgan hafta",
    },
    {
      title: 'Shu oy',
      comparison: metrics.month,
      previousLabel: "O'tgan oy",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Three summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {summaryCards.map((card, idx) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.24,
              delay: idx * 0.05,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {card.title}
              </span>
              {card.title === 'Shu oy' && (
                <span className="text-xs text-slate-400 dark:text-slate-500">
                  {currentMonthLabel}
                </span>
              )}
            </div>

            <div>
              <div className="text-2xl lg:text-[26px] font-bold tracking-tight text-slate-900 dark:text-white leading-tight mb-2">
                <AnimatedNumber value={card.comparison.current} />
              </div>
              <ComparisonIndicator
                comparison={card.comparison}
                previousLabel={card.previousLabel}
              />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Monthly Limit Card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
        className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs"
      >
        {metrics.monthLimitStatus ? (
          (() => {
            const st = metrics.monthLimitStatus;
            const barColor =
              st.zone === 'danger'
                ? 'bg-rose-500'
                : st.zone === 'warning'
                ? 'bg-amber-500'
                : 'bg-emerald-500';
            const statusTextColor =
              st.zone === 'danger'
                ? 'text-rose-600 dark:text-rose-400'
                : st.zone === 'warning'
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-emerald-600 dark:text-emerald-400';
            const StatusIcon =
              st.zone === 'danger'
                ? ShieldAlert
                : st.zone === 'warning'
                ? AlertTriangle
                : CheckCircle2;
            const statusLabel =
              st.zone === 'danger'
                ? 'Limitdan oshdi'
                : st.zone === 'warning'
                ? 'Limitga yaqin'
                : "Me'yorida";

            return (
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                        Oylik limit
                      </h3>
                      <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                        ·
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold ${statusTextColor}`}
                      >
                        <StatusIcon className="w-3.5 h-3.5" />
                        <span>{statusLabel}</span>
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-num">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {formatSom(st.spent)}
                      </span>{' '}
                      / {formatSom(st.limit)} ({st.percentUsed}%)
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={onOpenLimitModal}
                    className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors active:scale-95"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Tahrirlash</span>
                  </button>
                </div>

                {/* Progress bar */}
                <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: Math.min(st.percentUsed, 100) / 100 }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    style={{ transformOrigin: 'left' }}
                    className={`h-full w-full rounded-full ${barColor}`}
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                  {st.remaining >= 0 ? (
                    <p className="text-slate-700 dark:text-slate-200">
                      Kuniga yana{' '}
                      <span className="font-bold font-num text-emerald-600 dark:text-emerald-400">
                        {formatSom(st.dailyAllowance)}
                      </span>{' '}
                      sarflashingiz mumkin
                    </p>
                  ) : (
                    <p className="font-semibold text-rose-600 dark:text-rose-400 font-num">
                      Oylik limitdan {formatSom(Math.abs(st.remaining))} oshib ketdi
                    </p>
                  )}

                  <span className="text-xs text-slate-500 dark:text-slate-400 font-num">
                    {st.remaining >= 0
                      ? `Qolgan mablag': ${formatSom(st.remaining)} · ${st.remainingDays} kun`
                      : `Oy tugashiga ${st.remainingDays} kun qoldi`}
                  </span>
                </div>
              </div>
            );
          })()
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
                Oylik limit (ixtiyoriy)
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Oylik byudjet belgilab, kunlik qancha sarflash mumkinligini avtomatik hisoblang.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenLimitModal}
              className="h-11 px-5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white text-sm font-semibold shrink-0 transition-all active:scale-[0.98]"
            >
              Limit belgilash
            </button>
          </div>
        )}
      </motion.div>

      {/* Insights Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs flex items-center gap-4"
        >
          {metrics.topCategory ? (
            <>
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-xs"
                style={{ backgroundColor: metrics.topCategory.category.color }}
              >
                <CategoryIcon name={metrics.topCategory.category.icon} className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-0.5">
                  Eng ko&apos;p pul ketgan kategoriya
                </p>
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-base font-bold text-slate-900 dark:text-white truncate">
                    {metrics.topCategory.category.name}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 font-num">
                    ({metrics.topCategory.percentage}%)
                  </span>
                </div>
                <p className="text-sm font-semibold font-num text-slate-700 dark:text-slate-300 mt-0.5">
                  {formatSom(metrics.topCategory.total)}
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 shrink-0">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-0.5">
                  Eng ko&apos;p pul ketgan kategoriya
                </p>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Joriy oyda hali xarajat yo&apos;q
                </p>
              </div>
            </>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-900/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
            <CalendarDays className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-0.5">
              Kunlik o&apos;rtacha xarajat ({currentMonthLabel})
            </p>
            <p className="text-xl font-bold text-slate-900 dark:text-white">
              <AnimatedNumber value={metrics.dailyAverageMonth} />
            </p>
          </div>
        </motion.div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Last 7 days bar chart */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Oxirgi 7 kun
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Kunlik xarajatlar dinamikasi
              </p>
            </div>
            <button
              type="button"
              onClick={onNavigateHistory}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 py-1 px-2 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
            >
              Tarixni ko&apos;rish
            </button>
          </div>

          <div className="h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={metrics.last7Days}
                margin={{ top: 8, right: 4, left: -12, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={gridStrokeColor}
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: axisTickColor, fontSize: 12 }}
                  dy={6}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: axisTickColor, fontSize: 11 }}
                  tickFormatter={(val: number) =>
                    val >= 1_000_000
                      ? `${(val / 1_000_000).toFixed(1)}M`
                      : val >= 1000
                      ? `${Math.round(val / 1000)}k`
                      : String(val)
                  }
                />
                <Tooltip
                  content={<CustomBarTooltip />}
                  cursor={{
                    fill: theme === 'dark' ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.04)',
                    radius: 8,
                  }}
                />
                <Bar
                  dataKey="total"
                  radius={[8, 8, 4, 4]}
                  maxBarSize={42}
                  isAnimationActive={true}
                  animationDuration={500}
                >
                  {metrics.last7Days.map((entry) => (
                    <Cell
                      key={entry.dateKey}
                      fill={
                        entry.isToday
                          ? '#059669'
                          : theme === 'dark'
                          ? '#334155'
                          : '#CBD5E1'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Category donut chart */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Kategoriyalar bo&apos;yicha
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {currentMonthLabel} oyi ulushi
              </p>
            </div>
          </div>

          {metrics.categoryBreakdown.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
              <div className="h-[210px] w-full relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={metrics.categoryBreakdown}
                      dataKey="total"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={84}
                      paddingAngle={3}
                      stroke="none"
                      isAnimationActive={true}
                      animationDuration={550}
                    >
                      {metrics.categoryBreakdown.map((item) => (
                        <Cell key={item.categoryId} fill={item.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomPieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                  <span className="text-[11px] text-slate-400 dark:text-slate-500">
                    Jami oy
                  </span>
                  <span className="text-xs font-bold font-num text-slate-900 dark:text-white leading-tight mt-0.5">
                    {formatSom(metrics.month.current, false)}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 max-h-[210px] overflow-y-auto pr-1">
                {metrics.categoryBreakdown.map((item) => (
                  <div
                    key={item.categoryId}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
                        {item.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 font-num">
                      <span className="text-slate-400 dark:text-slate-500">
                        {item.percentage}%
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {formatSom(item.total, false)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-[210px] flex flex-col items-center justify-center text-center text-sm text-slate-500 dark:text-slate-400">
              <p>Joriy oyda xarajatlar mavjud emas.</p>
              <button
                type="button"
                onClick={onOpenAddExpense}
                className="mt-3 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
              >
                + Xarajat qo&apos;shish
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
