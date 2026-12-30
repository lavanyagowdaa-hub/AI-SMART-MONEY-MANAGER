import { useEffect, useState } from 'react';
import { X, Save, IndianRupee, Calendar, FileText, Tag } from 'lucide-react';
import { CATEGORIES, PAYMENT_METHODS, PAYMENT_META } from '../../constants/categories';
import { toDateInputValue } from '../../utils/formatters';

export default function ExpenseFormModal({ isOpen, onClose, expense, onSave, saving }) {
  const [form, setForm] = useState({
    title: '',
    amount: '',
    category: 'Food',
    date: toDateInputValue(),
    paymentMethod: 'UPI',
    note: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (expense && isOpen) {
      setForm({
        title: expense.title || '',
        amount: String(expense.amount ?? ''),
        category: expense.category || 'Food',
        date: toDateInputValue(expense.date),
        paymentMethod: expense.paymentMethod || 'UPI',
        note: expense.note || '',
      });
      setErrors({});
    }
  }, [expense, isOpen]);

  if (!isOpen) return null;

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'Title is required';
    const amt = Number(form.amount);
    if (form.amount === '' || Number.isNaN(amt) || amt <= 0) {
      next.amount = 'Enter a valid positive number';
    }
    if (!form.date) next.date = 'Date is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    await onSave({
      ...form,
      title: form.title.trim(),
      amount: Number(form.amount),
      note: form.note.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg animate-fade-in overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#0F1624]">
        <div className="flex items-center justify-between border-b border-slate-200/70 px-6 py-4 dark:border-white/[0.07]">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Edit Expense</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Update transaction details below
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Tag className="h-3.5 w-3.5 text-indigo-500" />
              Title *
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Swiggy Dinner"
              className="fintech-input"
            />
            {errors.title && <p className="mt-1 text-xs font-medium text-rose-500">{errors.title}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <IndianRupee className="h-3.5 w-3.5 text-indigo-500" />
                Amount (Rs.) *
              </label>
              <input
                type="number"
                step="any"
                min="0"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder="500"
                className="fintech-input tabular-nums"
              />
              {errors.amount && (
                <p className="mt-1 text-xs font-medium text-rose-500">{errors.amount}</p>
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
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="fintech-input"
              />
              {errors.date && <p className="mt-1 text-xs font-medium text-rose-500">{errors.date}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="fintech-input"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Payment Method
              </label>
              <div className="grid grid-cols-3 gap-2">
                {PAYMENT_METHODS.map((method) => {
                  const Icon = PAYMENT_META[method].icon;
                  const active = form.paymentMethod === method;
                  return (
                    <button
                      type="button"
                      key={method}
                      onClick={() => setForm({ ...form, paymentMethod: method })}
                      className={`flex flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-xs font-semibold transition ${
                        active
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-500/20 dark:text-indigo-200'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-slate-400 dark:hover:bg-white/[0.05]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {method}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <FileText className="h-3.5 w-3.5 text-indigo-500" />
              Note (Optional)
            </label>
            <textarea
              rows={2}
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              placeholder="Add any extra context..."
              className="fintech-input resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
