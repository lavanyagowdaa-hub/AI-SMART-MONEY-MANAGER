import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getCategoryMeta, PAYMENT_META } from '../../constants/categories';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function RecentTransactions({ transactions = [] }) {
  const navigate = useNavigate();

  return (
    <div className="fintech-card p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Recent Transactions
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Your last 5 logged expenses</p>
        </div>
        <button
          onClick={() => navigate('/expenses')}
          className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-500/10"
        >
          View All
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {transactions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center dark:border-white/10">
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            No expenses yet
          </p>
          <p className="mt-1 text-xs text-slate-400">Your latest transactions will show up here.</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
          {transactions.map((txn) => {
            const meta = getCategoryMeta(txn.category);
            const Icon = meta.icon;
            const payBadge = PAYMENT_META[txn.paymentMethod]?.badge || PAYMENT_META.UPI.badge;

            return (
              <div
                key={txn._id}
                className="flex items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${meta.bgLight} ${meta.bgDark}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {txn.title}
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span>{txn.category}</span>
                      <span>•</span>
                      <span>{formatDate(txn.date)}</span>
                      <span className={`rounded-md px-1.5 py-0.5 font-semibold ${payBadge}`}>
                        {txn.paymentMethod}
                      </span>
                    </div>
                  </div>
                </div>
                <p className="shrink-0 text-sm font-extrabold tabular-nums text-slate-900 dark:text-white">
                  -{formatCurrency(txn.amount)}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
