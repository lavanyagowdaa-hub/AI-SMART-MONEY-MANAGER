import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PlusCircle,
  IndianRupee,
  Calendar,
  FileText,
  Tag,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { expenseApi, budgetApi } from '../services/api';
import {
  CATEGORIES,
  PAYMENT_METHODS,
  PAYMENT_META,
  getCategoryMeta,
} from '../constants/categories';
import { formatCurrency, formatDate, toDateInputValue } from '../utils/formatters';

const INITIAL_FORM = {
  title: '',
  amount: '',
  category: 'Food',
  date: toDateInputValue(),
  paymentMethod: 'UPI',
  note: '',
};

export default function AddExpense({ onDataChanged, showToast }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [budgetInfo, setBudgetInfo] = useState(null);

  useEffect(() => {
    budgetApi
      .get()
      .then((res) => setBudgetInfo(res.data))
      .catch(() => {});
  }, []);

  const validate = () => {
    const next = {};
    if (!form.title.trim()) {
      next.title = 'Title is required';
    }
    const amt = Number(form.amount);
    if (form.amount === '' || Number.isNaN(amt)) {
      next.amount = 'Amount must be a valid number';
    } else if (amt <= 0) {
      next.amount = 'Amount must be greater than 0';
    }
    if (!form.date) {
      next.date = 'Date is required';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await expenseApi.create({
        title: form.title.trim(),
        amount: Number(form.amount),
        category: form.category,
        date: form.date,
        paymentMethod: form.paymentMethod,
        note: form.note.trim(),
      });
      showToast(`Added "${form.title.trim()}" (${formatCurrency(form.amount)})`, 'success');
      onDataChanged?.();
      setForm({ ...INITIAL_FORM, date: toDateInputValue() });
      setErrors({});
      // Refresh budget preview
      budgetApi
        .get()
        .then((res) => setBudgetInfo(res.data))
        .catch(() => {});
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const previewAmount = Number(form.amount) > 0 ? Number(form.amount) : 0;
  const meta = getCategoryMeta(form.category);
  const CatIcon = meta.icon;

  // Live impact preview for current month
  const selectedDate = new Date(form.date || Date.now());
  const now = new Date();
  const isCurrentMonth =
    selectedDate.getMonth() === now.getMonth() && selectedDate.getFullYear() === now.getFullYear();

  const projectedSpent = (budgetInfo?.totalSpent || 0) + (isCurrentMonth ? previewAmount : 0);
  const projectedPct =
    budgetInfo?.monthlyBudget > 0 ? (projectedSpent / budgetInfo.monthlyBudget) * 100 : 0;
  const projectedRemaining = (budgetInfo?.monthlyBudget || 0) - projectedSpent;

  return (
    <div className="mx-auto max-w-5xl animate-fade-in">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form Card */}
        <form onSubmit={handleSubmit} className="fintech-card p-6 sm:p-8 lg:col-span-7">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-glow">
              <PlusCircle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Record a Transaction
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                All fields marked * are required
              </p>
            </div>
          </div>

          <div className="space-y-5">
            {/* Title */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <Tag className="h-3.5 w-3.5 text-indigo-500" />
                Expense Title *
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => {
                  setForm({ ...form, title: e.target.value });
                  if (errors.title) setErrors({ ...errors, title: '' });
                }}
                placeholder="e.g., Grocery shopping at D-Mart"
                className={`fintech-input ${errors.title ? 'border-rose-500 ring-2 ring-rose-500/15' : ''}`}
              />
              {errors.title && (
                <p className="mt-1.5 text-xs font-semibold text-rose-500">{errors.title}</p>
              )}
            </div>

            {/* Amount & Date */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <IndianRupee className="h-3.5 w-3.5 text-indigo-500" />
                  Amount (Rs.) *
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={form.amount}
                  onChange={(e) => {
                    setForm({ ...form, amount: e.target.value });
                    if (errors.amount) setErrors({ ...errors, amount: '' });
                  }}
                  placeholder="0.00"
                  className={`fintech-input text-base font-bold tabular-nums ${
                    errors.amount ? 'border-rose-500 ring-2 ring-rose-500/15' : ''
                  }`}
                />
                {errors.amount && (
                  <p className="mt-1.5 text-xs font-semibold text-rose-500">{errors.amount}</p>
                )}
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <Calendar className="h-3.5 w-3.5 text-indigo-500" />
                  Date *
                </label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => {
                    setForm({ ...form, date: e.target.value });
                    if (errors.date) setErrors({ ...errors, date: '' });
                  }}
                  className="fintech-input"
                />
                {errors.date && (
                  <p className="mt-1.5 text-xs font-semibold text-rose-500">{errors.date}</p>
                )}
              </div>
            </div>

            {/* Category Dropdown */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Category *
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="fintech-input"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat} — {getCategoryMeta(cat).description}
                  </option>
                ))}
              </select>
            </div>

            {/* Payment Method */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Payment Method *
              </label>
              <div className="grid grid-cols-3 gap-3">
                {PAYMENT_METHODS.map((method) => {
                  const Icon = PAYMENT_META[method].icon;
                  const active = form.paymentMethod === method;
                  return (
                    <button
                      type="button"
                      key={method}
                      onClick={() => setForm({ ...form, paymentMethod: method })}
                      className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition-all ${
                        active
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-indigo-200'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-slate-400 dark:hover:bg-white/[0.05]'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {method}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Note */}
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <FileText className="h-3.5 w-3.5 text-indigo-500" />
                Note (Optional)
              </label>
              <textarea
                rows={3}
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="Add merchant details, split note, or reminder..."
                className="fintech-input resize-none"
              />
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button type="submit" disabled={submitting} className="btn-primary flex-1 py-3">
                <CheckCircle2 className="h-4 w-4" />
                {submitting ? 'Saving Expense...' : 'Save Expense'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/expenses')}
                className="btn-secondary py-3"
              >
                View List
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </form>

        {/* Live Preview & Budget Impact Panel */}
        <div className="space-y-5 lg:col-span-5">
          <div className="fintech-card p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Live Transaction Preview
            </p>
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-slate-50/70 p-4 dark:border-white/[0.07] dark:bg-white/[0.03]">
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${meta.bgLight} ${meta.bgDark}`}
                >
                  <CatIcon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                    {form.title.trim() || 'Expense Title'}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {form.category} • {formatDate(form.date)} • {form.paymentMethod}
                  </p>
                </div>
              </div>
              <p className="shrink-0 text-base font-extrabold tabular-nums text-slate-900 dark:text-white">
                -{formatCurrency(previewAmount)}
              </p>
            </div>
            {form.note.trim() && (
              <p className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2 text-xs italic text-slate-600 dark:bg-white/[0.03] dark:text-slate-400">
                &ldquo;{form.note.trim()}&rdquo;
              </p>
            )}
          </div>

          {budgetInfo && (
            <div className="fintech-card p-6">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Monthly Budget Impact
                </p>
                {projectedPct >= 80 ? (
                  <AlertTriangle
                    className={`h-4 w-4 ${projectedPct >= 100 ? 'text-rose-500' : 'text-amber-500'}`}
                  />
                ) : (
                  <ShieldCheck className="h-4 w-4 text-emerald-500" />
                )}
              </div>

              <div className="mt-4 space-y-2 text-sm tabular-nums">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Current Spent</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {formatCurrency(budgetInfo.totalSpent)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">After This Expense</span>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">
                    {formatCurrency(projectedSpent)}
                  </span>
                </div>
                <div className="border-t border-slate-100 pt-2 dark:border-white/[0.06] flex justify-between">
                  <span className="font-medium text-slate-600 dark:text-slate-300">
                    Projected Balance
                  </span>
                  <span
                    className={`font-extrabold ${
                      projectedRemaining < 0
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {formatCurrency(projectedRemaining)}
                  </span>
                </div>
              </div>

              <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/[0.08]">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    projectedPct >= 100
                      ? 'bg-rose-500'
                      : projectedPct >= 80
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(0, projectedPct))}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {projectedPct >= 100
                  ? 'Budget Exceeded! This expense pushes you past your monthly limit.'
                  : projectedPct >= 80
                    ? `Warning: You will reach ${projectedPct.toFixed(1)}% of your monthly budget.`
                    : `Safe zone: ${projectedPct.toFixed(1)}% of ${formatCurrency(budgetInfo.monthlyBudget)} used.`}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
