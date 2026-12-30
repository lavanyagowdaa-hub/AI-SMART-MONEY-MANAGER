import { ShieldCheck, AlertTriangle, AlertOctagon, SlidersHorizontal } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatCurrency } from '../../utils/formatters';

export default function BudgetProgressBanner({ totalSpent, monthlyBudget, percentUsed }) {
  const navigate = useNavigate();
  const safePercent = Number(percentUsed) || 0;
  const barWidth = Math.min(100, Math.max(0, safePercent));
  const isExceeded = safePercent >= 100;
  const isWarning = !isExceeded && safePercent >= 80;

  const config = isExceeded
    ? {
        wrapper:
          'border-rose-200 bg-gradient-to-r from-rose-50 via-white to-rose-50/70 dark:border-rose-500/30 dark:from-rose-500/15 dark:via-[#141422] dark:to-rose-500/10',
        badge: 'bg-rose-600 text-white',
        badgeText: 'Budget Exceeded!',
        bar: 'bg-gradient-to-r from-rose-500 to-red-600',
        icon: AlertOctagon,
        iconColor: 'text-rose-600 dark:text-rose-400',
        message: `You've crossed your monthly budget by ${formatCurrency(totalSpent - monthlyBudget)}. Pause non-essential spending to recover.`,
      }
    : isWarning
      ? {
          wrapper:
            'border-amber-200 bg-gradient-to-r from-amber-50 via-white to-orange-50/70 dark:border-amber-500/30 dark:from-amber-500/15 dark:via-[#171620] dark:to-orange-500/10',
          badge: 'bg-amber-500 text-white',
          badgeText: 'Approaching Limit',
          bar: 'bg-gradient-to-r from-amber-400 to-orange-500',
          icon: AlertTriangle,
          iconColor: 'text-amber-600 dark:text-amber-400',
          message: `Heads up! You've used ${safePercent.toFixed(1)}% of your budget (${formatCurrency(monthlyBudget - totalSpent)} left).`,
        }
      : {
          wrapper:
            'border-emerald-200/80 bg-gradient-to-r from-emerald-50/80 via-white to-indigo-50/40 dark:border-emerald-500/20 dark:from-emerald-500/10 dark:via-surface-cardDark dark:to-indigo-500/5',
          badge: 'bg-emerald-600 text-white',
          badgeText: 'On Track',
          bar: 'bg-gradient-to-r from-emerald-500 to-teal-400',
          icon: ShieldCheck,
          iconColor: 'text-emerald-600 dark:text-emerald-400',
          message: `Great pacing! ${formatCurrency(Math.max(0, monthlyBudget - totalSpent))} remaining in your monthly budget.`,
        };

  const StatusIcon = config.icon;

  return (
    <div className={`rounded-2xl border p-5 shadow-card dark:shadow-card-dark ${config.wrapper}`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/80 shadow-sm ring-1 ring-slate-200/60 dark:bg-white/[0.06] dark:ring-white/10">
            <StatusIcon className={`h-5 w-5 ${config.iconColor}`} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Monthly Budget Usage
              </h2>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${config.badge}`}
              >
                {config.badgeText}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">{config.message}</p>
          </div>
        </div>

        <button
          onClick={() => navigate('/budget')}
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-slate-200/80 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/10 sm:self-center"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Adjust Budget
        </button>
      </div>

      {/* Progress Track */}
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs font-semibold tabular-nums">
          <span className="text-slate-700 dark:text-slate-200">
            {formatCurrency(totalSpent)} spent
          </span>
          <span className="text-slate-500 dark:text-slate-400">
            {safePercent.toFixed(1)}% of {formatCurrency(monthlyBudget)}
          </span>
        </div>
        <div className="relative h-3.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/[0.08]">
          {/* 80% warning marker line */}
          <div
            className="absolute inset-y-0 z-10 w-0.5 bg-amber-500/70"
            style={{ left: '80%' }}
            title="80% warning threshold"
          />
          <div
            className={`h-full rounded-full transition-all duration-700 ease-out ${config.bar}`}
            style={{ width: `${barWidth}%` }}
          />
        </div>
        <div className="relative mt-1.5 flex justify-between text-[10px] font-medium text-slate-400 dark:text-slate-500">
          <span>0%</span>
          <span className="absolute left-[80%] -translate-x-1/2 whitespace-nowrap">80% warning</span>
          <span>100%</span>
        </div>
      </div>
    </div>
  );
}
