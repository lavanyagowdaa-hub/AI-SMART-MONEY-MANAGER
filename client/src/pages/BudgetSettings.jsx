import { useCallback, useEffect, useState } from 'react';
import {
  SlidersHorizontal,
  Save,
  ShieldCheck,
  AlertTriangle,
  AlertOctagon,
  CalendarDays,
  IndianRupee,
} from 'lucide-react';
import { budgetApi } from '../services/api';
import { formatCurrency } from '../utils/formatters';
import { SkeletonBlock } from '../components/common/LoadingSkeleton';

const PRESETS = [15000, 25000, 35000, 50000, 75000, 100000];

export default function BudgetSettings({ refreshKey, onDataChanged, showToast }) {
  const [budgetData, setBudgetData] = useState(null);
  const [inputValue, setInputValue] = useState('25000');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadBudget = useCallback(async () => {
    setLoading(true);
    try {
      const res = await budgetApi.get();
      setBudgetData(res.data);
      setInputValue(String(res.data.monthlyBudget));
    } catch (err) {
      showToast?.(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadBudget();
  }, [loadBudget, refreshKey]);

  const handleSave = async (e) => {
    e.preventDefault();
    const numeric = Number(inputValue);
    if (inputValue === '' || Number.isNaN(numeric) || numeric < 0) {
      setError('Please enter a valid non-negative number');
      return;
    }
    setError('');
    setSaving(true);
    try {
      const res = await budgetApi.save(numeric);
      setBudgetData(res.data);
      showToast(`Monthly budget saved: ${formatCurrency(res.data.monthlyBudget)}`, 'success');
      onDataChanged?.();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <SkeletonBlock className="h-64 rounded-2xl" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <SkeletonBlock key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const previewBudget = Number(inputValue) >= 0 && inputValue !== '' ? Number(inputValue) : 0;
  const totalSpent = budgetData?.totalSpent || 0;
  const previewRemaining = previewBudget - totalSpent;
  const previewPercent = previewBudget > 0 ? (totalSpent / previewBudget) * 100 : 0;
  const daysRemaining = budgetData?.daysRemaining || 1;
  const dailySafeSpend = previewRemaining > 0 ? Math.round(previewRemaining / daysRemaining) : 0;

  const isExceeded = previewPercent >= 100;
  const isWarning = !isExceeded && previewPercent >= 80;

  return (
    <div className="mx-auto max-w-4xl animate-fade-in space-y-6">
      {/* Main Settings Card */}
      <form onSubmit={handleSave} className="fintech-card p-6 sm:p-8">
        <div className="flex items-start gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-glow">
            <SlidersHorizontal className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Monthly Budget Configuration
            </h2>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              Set your target limit. SmartMoney AI triggers an{' '}
              <span className="font-semibold text-amber-600 dark:text-amber-400">
                Orange Warning at 80%
              </span>{' '}
              and a{' '}
              <span className="font-semibold text-rose-600 dark:text-rose-400">
                Red Alert at 100%
              </span>
              .
            </p>
          </div>
        </div>

        <div className="mt-7">
          <label className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <IndianRupee className="h-3.5 w-3.5 text-indigo-500" />
            Monthly Budget Limit (Rs.)
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="number"
              min="0"
              step="100"
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., 35000"
              className="fintech-input flex-1 text-xl font-extrabold tabular-nums"
            />
            <button type="submit" disabled={saving} className="btn-primary px-6 py-3">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Budget'}
            </button>
          </div>
          {error && <p className="mt-2 text-xs font-semibold text-rose-500">{error}</p>}

          {/* Interactive slider */}
          <div className="mt-5">
            <input
              type="range"
              min="5000"
              max="150000"
              step="1000"
              value={Math.min(150000, Math.max(5000, previewBudget || 5000))}
              onChange={(e) => setInputValue(e.target.value)}
              className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-indigo-600 dark:bg-white/10"
            />
            <div className="mt-1 flex justify-between text-[11px] font-medium text-slate-400">
              <span>₹5k</span>
              <span>₹50k</span>
              <span>₹1L</span>
              <span>₹1.5L</span>
            </div>
          </div>

          {/* Quick presets */}
          <div className="mt-5">
            <p className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              Quick Presets
            </p>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((preset) => {
                const active = Number(inputValue) === preset;
                return (
                  <button
                    type="button"
                    key={preset}
                    onClick={() => setInputValue(String(preset))}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-bold tabular-nums transition ${
                      active
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-indigo-200'
                        : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08]'
                    }`}
                  >
                    {formatCurrency(preset)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </form>

      {/* Live Preview Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="fintech-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Spent This Month
          </p>
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
            {formatCurrency(totalSpent)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {previewPercent.toFixed(1)}% of proposed budget
          </p>
        </div>

        <div className="fintech-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Remaining Balance
          </p>
          <p
            className={`mt-2 text-2xl font-extrabold tabular-nums ${
              previewRemaining < 0
                ? 'text-rose-600 dark:text-rose-400'
                : isWarning
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {formatCurrency(previewRemaining)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {previewRemaining < 0 ? 'Over budget!' : 'Available to spend'}
          </p>
        </div>

        <div className="fintech-card p-5">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
            <CalendarDays className="h-3.5 w-3.5" />
            Daily Safe Spend
          </p>
          <p className="mt-2 text-2xl font-extrabold tabular-nums text-indigo-600 dark:text-indigo-400">
            {formatCurrency(dailySafeSpend)}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Across {daysRemaining} remaining day{daysRemaining === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      {/* Live Alert Status Card */}
      <div
        className={`rounded-2xl border p-6 ${
          isExceeded
            ? 'border-rose-200 bg-rose-50/80 dark:border-rose-500/30 dark:bg-rose-500/10'
            : isWarning
              ? 'border-amber-200 bg-amber-50/80 dark:border-amber-500/30 dark:bg-amber-500/10'
              : 'border-emerald-200 bg-emerald-50/80 dark:border-emerald-500/25 dark:bg-emerald-500/10'
        }`}
      >
        <div className="flex items-start gap-3.5">
          {isExceeded ? (
            <AlertOctagon className="h-6 w-6 shrink-0 text-rose-600 dark:text-rose-400" />
          ) : isWarning ? (
            <AlertTriangle className="h-6 w-6 shrink-0 text-amber-600 dark:text-amber-400" />
          ) : (
            <ShieldCheck className="h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
          )}
          <div className="flex-1">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {isExceeded
                ? 'Red Alert: Budget Exceeded!'
                : isWarning
                  ? 'Orange Warning: Crossed 80% Threshold'
                  : 'Healthy Budget Buffer'}
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              {isExceeded
                ? `Your current spending (${formatCurrency(totalSpent)}) exceeds ${formatCurrency(previewBudget)} by ${formatCurrency(totalSpent - previewBudget)}.`
                : isWarning
                  ? `You have crossed 80% of ${formatCurrency(previewBudget)}. Warning threshold starts at ${formatCurrency(previewBudget * 0.8)}.`
                  : `You are safely under your 80% warning mark (${formatCurrency(previewBudget * 0.8)}).`}
            </p>
            <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-white/80 dark:bg-black/25">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isExceeded ? 'bg-rose-500' : isWarning ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(100, Math.max(0, previewPercent))}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
