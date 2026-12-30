import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  ArrowUpDown,
  Pencil,
  Trash2,
  Plus,
  X,
  AlertCircle,
} from 'lucide-react';
import { expenseApi } from '../services/api';
import { CATEGORIES, PAYMENT_META, getCategoryMeta } from '../constants/categories';
import { formatCurrency, formatDate } from '../utils/formatters';
import { ListSkeleton } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';
import ExpenseFormModal from '../components/expenses/ExpenseFormModal';
import DeleteConfirmModal from '../components/expenses/DeleteConfirmModal';

export default function Expenses({ refreshKey, onDataChanged, showToast }) {
  const navigate = useNavigate();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search, Filter, Sort state
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');

  // Edit / Delete modal state
  const [editingExpense, setEditingExpense] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingExpense, setDeletingExpense] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [seeding, setSeeding] = useState(false);

  // Debounce search input for smooth querying
  useEffect(() => {
    const timer = setTimeout(() => setSearchQuery(searchInput.trim()), 260);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await expenseApi.getAll({
        search: searchQuery || undefined,
        category: categoryFilter !== 'All' ? categoryFilter : undefined,
        sortBy,
        order: sortOrder,
      });
      setExpenses(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, categoryFilter, sortBy, sortOrder]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses, refreshKey]);

  const filteredTotal = useMemo(
    () => expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    [expenses]
  );

  const hasFilters = Boolean(searchQuery) || categoryFilter !== 'All';

  const handleSaveEdit = async (payload) => {
    setSavingEdit(true);
    try {
      await expenseApi.update(editingExpense._id, payload);
      showToast('Expense updated successfully', 'success');
      setEditingExpense(null);
      onDataChanged?.();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingExpense) return;
    setIsDeleting(true);
    try {
      await expenseApi.remove(deletingExpense._id);
      showToast(`Deleted "${deletingExpense.title}"`, 'success');
      setDeletingExpense(null);
      onDataChanged?.();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleLoadDemo = async () => {
    setSeeding(true);
    try {
      const res = await expenseApi.seedDemo(false);
      showToast(res.message || 'Demo data loaded!', 'success');
      onDataChanged?.();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSeeding(false);
    }
  };

  const clearFilters = () => {
    setSearchInput('');
    setSearchQuery('');
    setCategoryFilter('All');
  };

  return (
    <div className="animate-fade-in space-y-5">
      {/* Control Toolbar */}
      <div className="fintech-card p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Search */}
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search expenses by title or note..."
              className="fintech-input pl-10 pr-9"
            />
            {searchInput && (
              <button
                onClick={() => setSearchInput('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Category filter */}
          <div className="relative md:col-span-3">
            <Filter className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="fintech-input pl-10"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Sort field + direction */}
          <div className="flex gap-2 md:col-span-4">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="fintech-input flex-1"
            >
              <option value="date">Sort by Date</option>
              <option value="amount">Sort by Amount</option>
            </select>
            <button
              onClick={() => setSortOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
              className="btn-secondary shrink-0 px-3"
              title={`Toggle sort direction (${sortOrder === 'desc' ? 'High to Low / Newest' : 'Low to High / Oldest'})`}
            >
              <ArrowUpDown className="h-4 w-4" />
              <span className="text-xs font-bold uppercase">{sortOrder}</span>
            </button>
          </div>
        </div>

        {/* Quick category pills */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          {['All', ...CATEGORIES].map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/10'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results summary strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs sm:text-sm">
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
          <span>
            Showing{' '}
            <strong className="font-bold text-slate-900 dark:text-white">{expenses.length}</strong>{' '}
            expense{expenses.length === 1 ? '' : 's'}
          </span>
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Reset filters
            </button>
          )}
        </div>
        <div className="rounded-xl bg-white px-3.5 py-1.5 font-semibold text-slate-600 ring-1 ring-slate-200/80 tabular-nums dark:bg-white/[0.04] dark:text-slate-300 dark:ring-white/10">
          Filtered Total:{' '}
          <span className="font-extrabold text-slate-900 dark:text-white">
            {formatCurrency(filteredTotal)}
          </span>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <ListSkeleton />
      ) : error ? (
        <div className="fintech-card flex flex-col items-center p-10 text-center">
          <AlertCircle className="h-8 w-8 text-rose-500" />
          <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">{error}</p>
          <button onClick={fetchExpenses} className="btn-primary mt-4">
            Try Again
          </button>
        </div>
      ) : expenses.length === 0 ? (
        hasFilters ? (
          <div className="fintech-card py-14 text-center">
            <p className="text-base font-bold text-slate-900 dark:text-white">
              No matching expenses
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Try adjusting your search query or category filter.
            </p>
            <button onClick={clearFilters} className="btn-secondary mt-4">
              Clear Filters
            </button>
          </div>
        ) : (
          <EmptyState
            title="No expenses yet"
            description="Your transaction ledger is empty. Add your first expense or load realistic demo data to explore sorting, editing, and analytics."
            onAddExpense={() => navigate('/add')}
            onLoadDemo={handleLoadDemo}
            loadingDemo={seeding}
          />
        )
      ) : (
        <div className="fintech-card overflow-hidden">
          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-white/[0.06] dark:bg-white/[0.02] dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3.5">Transaction</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Payment</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5 text-right">Amount</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                {expenses.map((exp) => {
                  const meta = getCategoryMeta(exp.category);
                  const CatIcon = meta.icon;
                  const payBadge = PAYMENT_META[exp.paymentMethod]?.badge || PAYMENT_META.UPI.badge;
                  return (
                    <tr
                      key={exp._id}
                      className="group transition hover:bg-slate-50/80 dark:hover:bg-white/[0.03]"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3.5">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${meta.bgLight} ${meta.bgDark}`}
                          >
                            <CatIcon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 dark:text-white">
                              {exp.title}
                            </p>
                            {exp.note && (
                              <p className="max-w-[260px] truncate text-xs text-slate-400">
                                {exp.note}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-semibold ring-1 ${meta.bgLight} ${meta.bgDark}`}
                        >
                          {exp.category}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-semibold ${payBadge}`}
                        >
                          {exp.paymentMethod}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-xs font-medium text-slate-500 dark:text-slate-400">
                        {formatDate(exp.date)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-right text-sm font-extrabold tabular-nums text-slate-900 dark:text-white">
                        {formatCurrency(exp.amount)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setEditingExpense(exp)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
                            title="Edit expense"
                            aria-label={`Edit ${exp.title}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setDeletingExpense(exp)}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                            title="Delete expense"
                            aria-label={`Delete ${exp.title}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile card list */}
          <div className="divide-y divide-slate-100 dark:divide-white/[0.06] md:hidden">
            {expenses.map((exp) => {
              const meta = getCategoryMeta(exp.category);
              const CatIcon = meta.icon;
              const payBadge = PAYMENT_META[exp.paymentMethod]?.badge || PAYMENT_META.UPI.badge;
              return (
                <div key={exp._id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${meta.bgLight} ${meta.bgDark}`}
                      >
                        <CatIcon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                          {exp.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {exp.category} • {formatDate(exp.date)}
                        </p>
                      </div>
                    </div>
                    <p className="shrink-0 text-sm font-extrabold tabular-nums text-slate-900 dark:text-white">
                      {formatCurrency(exp.amount)}
                    </p>
                  </div>
                  {exp.note && (
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{exp.note}</p>
                  )}
                  <div className="mt-3 flex items-center justify-between">
                    <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${payBadge}`}>
                      {exp.paymentMethod}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setEditingExpense(exp)}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:bg-white/[0.06] dark:text-slate-200"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </button>
                      <button
                        onClick={() => setDeletingExpense(exp)}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-600 dark:bg-rose-500/15 dark:text-rose-400"
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Floating mobile quick-add shortcut */}
      <button
        onClick={() => navigate('/add')}
        className="fixed bottom-5 right-5 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-xl shadow-indigo-500/30 transition active:scale-95 md:hidden"
        aria-label="Add expense"
      >
        <Plus className="h-6 w-6" />
      </button>

      {/* Edit Modal */}
      <ExpenseFormModal
        isOpen={Boolean(editingExpense)}
        expense={editingExpense}
        onClose={() => setEditingExpense(null)}
        onSave={handleSaveEdit}
        saving={savingEdit}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        expense={deletingExpense}
        onCancel={() => setDeletingExpense(null)}
        onConfirm={handleConfirmDelete}
        deleting={isDeleting}
      />
    </div>
  );
}
