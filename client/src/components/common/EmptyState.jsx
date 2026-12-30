import { Wallet, Plus, Sparkles } from 'lucide-react';

export default function EmptyState({
  title = 'No expenses yet',
  description = 'Start tracking your spending by adding your first expense, or load realistic demo data to explore all charts and AI insights.',
  onAddExpense,
  onLoadDemo,
  loadingDemo = false,
  icon: Icon = Wallet,
}) {
  return (
    <div className="fintech-card flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/15 to-violet-500/15 text-indigo-600 ring-1 ring-indigo-500/20 dark:text-indigo-300">
        <Icon className="h-8 w-8" />
      </div>
      <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">{description}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {onAddExpense && (
          <button onClick={onAddExpense} className="btn-primary">
            <Plus className="h-4 w-4" />
            Add First Expense
          </button>
        )}
        {onLoadDemo && (
          <button onClick={onLoadDemo} disabled={loadingDemo} className="btn-secondary">
            <Sparkles className="h-4 w-4 text-indigo-500" />
            {loadingDemo ? 'Loading Demo...' : 'Load Demo Data'}
          </button>
        )}
      </div>
    </div>
  );
}
