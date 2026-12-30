import { useCallback, useEffect, useState } from 'react';
import {
  Sparkles,
  Lightbulb,
  AlertTriangle,
  TrendingUp,
  CheckCircle2,
  Info,
  RefreshCw,
  Flame,
  CalendarClock,
  Wallet,
  AlertCircle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from 'recharts';
import { expenseApi } from '../services/api';
import { useTheme } from '../context/ThemeContext';
import { formatCurrency } from '../utils/formatters';
import { SkeletonBlock } from '../components/common/LoadingSkeleton';

const SEVERITY_META = {
  alert: {
    icon: AlertTriangle,
    border: 'border-rose-200 dark:border-rose-500/30',
    badge: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
    iconBox: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400',
    label: 'Action Needed',
  },
  warning: {
    icon: TrendingUp,
    border: 'border-amber-200 dark:border-amber-500/30',
    badge: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
    iconBox: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
    label: 'Optimization',
  },
  positive: {
    icon: CheckCircle2,
    border: 'border-emerald-200 dark:border-emerald-500/30',
    badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
    iconBox: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
    label: 'Strong Signal',
  },
  info: {
    icon: Info,
    border: 'border-indigo-200 dark:border-indigo-500/30',
    badge: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300',
    iconBox: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400',
    label: 'AI Analysis',
  },
  tip: {
    icon: Lightbulb,
    border: 'border-violet-200 dark:border-violet-500/30',
    badge: 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300',
    iconBox: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400',
    label: 'Strategy',
  },
};

function CompareTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-xl dark:border-white/10 dark:bg-[#141C2E]">
      <p className="mb-1 text-xs font-bold text-slate-900 dark:text-white">{label}</p>
      {payload.map((entry) => (
        <p key={entry.dataKey} className="text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
          <span
            className="mr-1.5 inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          {entry.name}: {formatCurrency(entry.value)}
        </p>
      ))}
    </div>
  );
}

export default function AiInsights({ refreshKey }) {
  const { isDark } = useTheme();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadInsights = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await expenseApi.getAiInsight();
      setData(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInsights();
  }, [loadInsights, refreshKey]);

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonBlock className="h-52 w-full rounded-3xl" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <SkeletonBlock key={i} className="h-44 rounded-2xl" />
          ))}
        </div>
        <SkeletonBlock className="h-28 w-full rounded-2xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="fintech-card flex flex-col items-center p-12 text-center">
        <AlertCircle className="h-10 w-10 text-rose-500" />
        <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
          Unable to generate AI insights
        </h3>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{error}</p>
        <button onClick={loadInsights} className="btn-primary mt-5">
          <RefreshCw className="h-4 w-4" />
          Retry Analysis
        </button>
      </div>
    );
  }

  const score = data?.healthScore?.score ?? 0;
  const grade = data?.healthScore?.grade ?? 'Analyzing';
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;
  const scoreStroke =
    score >= 85 ? '#34D399' : score >= 70 ? '#818CF8' : score >= 50 ? '#FBBF24' : '#FB7185';

  const summary = data?.summary || {};
  const comparison = data?.categoryComparison || [];
  const paymentBreakdown = data?.paymentBreakdown || [];

  return (
    <div className="animate-fade-in space-y-6">
      {/* Hero AI Advisor Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-indigo-500/25 bg-gradient-to-br from-[#0B1120] via-[#151A38] to-[#1E1B4B] p-6 text-white shadow-2xl sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-10 h-56 w-56 rounded-full bg-emerald-500/20 blur-3xl" />

        <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold tracking-wide text-indigo-200 ring-1 ring-white/15">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              AI Personal Finance Engine
            </div>
            <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {summary.topCategory
                ? `Your highest spend is ${summary.topCategory.category} (${summary.topCategory.share}%)`
                : 'Ready to Analyze Your Spending Habits'}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
              {data?.hasData
                ? `We compared your current month (${formatCurrency(summary.currentTotal)}) against last month (${formatCurrency(summary.lastTotal)}), daily burn rate, category concentration, and payment habits to produce 3 targeted actions below.`
                : 'Log a few expenses this month to unlock month-over-month comparisons, top-category reduction goals, and daily burn-rate forecasting.'}
            </p>

            {/* Quick metric strip */}
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-white/[0.07] p-3.5 ring-1 ring-white/10">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  <Flame className="h-3.5 w-3.5 text-amber-300" />
                  Daily Burn
                </div>
                <p className="mt-1 text-lg font-extrabold tabular-nums">
                  {formatCurrency(summary.dailyAverage)}
                </p>
              </div>
              <div className="rounded-2xl bg-white/[0.07] p-3.5 ring-1 ring-white/10">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  <Wallet className="h-3.5 w-3.5 text-indigo-300" />
                  Projected Spend
                </div>
                <p className="mt-1 text-lg font-extrabold tabular-nums">
                  {formatCurrency(summary.projectedSpend)}
                </p>
              </div>
              <div className="col-span-2 rounded-2xl bg-white/[0.07] p-3.5 ring-1 ring-white/10 sm:col-span-1">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  <CalendarClock className="h-3.5 w-3.5 text-emerald-300" />
                  Days Left
                </div>
                <p className="mt-1 text-lg font-extrabold tabular-nums">
                  {summary.daysRemaining ?? 0} {summary.daysRemaining === 1 ? 'day' : 'days'}
                </p>
              </div>
            </div>
          </div>

          {/* Animated radial Financial Health Score */}
          <div className="flex flex-col items-center justify-center lg:col-span-4">
            <div className="relative flex h-40 w-40 items-center justify-center">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 140 140">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="12"
                  fill="none"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  stroke={scoreStroke}
                  strokeWidth="12"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  style={{ transition: 'stroke-dashoffset 0.9s ease-out' }}
                />
              </svg>
              <div className="absolute flex flex-col items-center text-center">
                <span className="text-4xl font-extrabold tabular-nums">{score}</span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                  {grade}
                </span>
              </div>
            </div>
            <p className="mt-2 text-xs font-semibold text-indigo-200">
              Financial Health Score / 100
            </p>
            <button
              onClick={loadInsights}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/20"
            >
              <RefreshCw className="h-3 w-3" />
              Re-analyze
            </button>
          </div>
        </div>
      </div>

      {/* 3 Smart Insights Cards */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            3 Smart AI Insights
          </h3>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Updated from live MongoDB data
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {(data?.insights || []).map((insight, index) => {
            const style = SEVERITY_META[insight.severity] || SEVERITY_META.info;
            const Icon = style.icon;
            return (
              <div
                key={insight.id || index}
                className={`fintech-card flex flex-col justify-between border p-5 ${style.border}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${style.iconBox}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${style.badge}`}>
                      {insight.metric || style.label}
                    </span>
                  </div>
                  <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Insight #{index + 1} • {insight.category}
                  </p>
                  <h4 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                    {insight.title}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {insight.message}
                  </p>
                </div>

                {insight.potentialSavings > 0 && (
                  <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs dark:bg-white/[0.04]">
                    <span className="font-medium text-slate-500 dark:text-slate-400">
                      Estimated Impact
                    </span>
                    <span className="font-extrabold tabular-nums text-emerald-600 dark:text-emerald-400">
                      Save {formatCurrency(insight.potentialSavings)}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Personalized Saving Tip Banner */}
      {data?.savingTip && (
        <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50 via-white to-teal-50/70 p-6 shadow-card dark:border-emerald-500/25 dark:from-emerald-500/15 dark:via-surface-cardDark dark:to-teal-500/10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/25">
              <Lightbulb className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-emerald-600/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:bg-emerald-400/20 dark:text-emerald-300">
                  Saving Tip • {data.savingTip.tag}
                </span>
              </div>
              <h3 className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
                {data.savingTip.title}
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {data.savingTip.message}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Analytics Row: Score Breakdown + Category Comparison Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Score Breakdown & Payment Habits */}
        <div className="fintech-card p-6 lg:col-span-5 space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Health Score Breakdown
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              How your score out of 100 is calculated
            </p>
            <div className="mt-4 space-y-3.5">
              {(data?.healthScore?.breakdown || []).map((item) => (
                <div key={item.label}>
                  <div className="mb-1 flex justify-between text-xs font-semibold">
                    <span className="text-slate-700 dark:text-slate-200">{item.label}</span>
                    <span className="tabular-nums text-slate-500 dark:text-slate-400">
                      {item.score}/100
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.08]">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        item.score >= 80
                          ? 'bg-emerald-500'
                          : item.score >= 60
                            ? 'bg-indigo-500'
                            : 'bg-amber-500'
                      }`}
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-5 dark:border-white/[0.06]">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Payment Method Pattern
            </h4>
            <div className="mt-3 grid grid-cols-3 gap-2.5">
              {paymentBreakdown.map((pm) => (
                <div
                  key={pm.method}
                  className="rounded-xl bg-slate-50 p-3 text-center dark:bg-white/[0.04]"
                >
                  <p className="text-[11px] font-bold uppercase text-slate-400">{pm.method}</p>
                  <p className="mt-1 text-base font-extrabold tabular-nums text-slate-900 dark:text-white">
                    {pm.percent}%
                  </p>
                  <p className="text-[10px] tabular-nums text-slate-500 dark:text-slate-400">
                    {formatCurrency(pm.amount, { compact: true })}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* This Month vs Last Month Category Comparison */}
        <div className="fintech-card flex flex-col p-6 lg:col-span-7">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            This Month vs Last Month
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Side-by-side category comparison to spot spending jumps
          </p>

          {comparison.length === 0 ? (
            <div className="flex flex-1 items-center justify-center py-14 text-sm text-slate-400">
              Add expenses across months to view category comparisons.
            </div>
          ) : (
            <div className="mt-5 h-[290px] w-full flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparison} margin={{ top: 8, right: 8, left: -12, bottom: 4 }}>
                  <CartesianGrid
                    strokeDasharray="4 4"
                    vertical={false}
                    stroke={isDark ? 'rgba(255,255,255,0.06)' : '#E2E8F0'}
                  />
                  <XAxis
                    dataKey="category"
                    interval={0}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 11, fontWeight: 600 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => formatCurrency(v, { compact: true })}
                    tick={{ fill: isDark ? '#64748B' : '#94A3B8', fontSize: 11 }}
                  />
                  <Tooltip
                    content={<CompareTooltip />}
                    cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(99,102,241,0.05)' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar
                    name="Last Month"
                    dataKey="previous"
                    fill={isDark ? '#475569' : '#CBD5E1'}
                    radius={[6, 6, 0, 0]}
                    maxBarSize={26}
                  />
                  <Bar
                    name="This Month"
                    dataKey="current"
                    fill="#6366F1"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={26}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
