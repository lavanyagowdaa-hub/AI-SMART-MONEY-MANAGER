import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

const TONE_MAP = {
  indigo: {
    iconWrap: 'bg-indigo-50 text-indigo-600 ring-indigo-200/70 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/25',
    glow: 'from-indigo-500/10',
  },
  emerald: {
    iconWrap: 'bg-emerald-50 text-emerald-600 ring-emerald-200/70 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/25',
    glow: 'from-emerald-500/10',
  },
  amber: {
    iconWrap: 'bg-amber-50 text-amber-600 ring-amber-200/70 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/25',
    glow: 'from-amber-500/10',
  },
  rose: {
    iconWrap: 'bg-rose-50 text-rose-600 ring-rose-200/70 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/25',
    glow: 'from-rose-500/10',
  },
  violet: {
    iconWrap: 'bg-violet-50 text-violet-600 ring-violet-200/70 dark:bg-violet-500/15 dark:text-violet-300 dark:ring-violet-500/25',
    glow: 'from-violet-500/10',
  },
};

export default function StatCard({
  label,
  value,
  sublabel,
  icon: Icon,
  tone = 'indigo',
  trend,
  onClick,
}) {
  const styles = TONE_MAP[tone] || TONE_MAP.indigo;
  const clickable = typeof onClick === 'function';

  return (
    <div
      onClick={onClick}
      className={`fintech-card group relative overflow-hidden p-5 ${
        clickable ? 'cursor-pointer hover:-translate-y-0.5 hover:border-indigo-300 dark:hover:border-indigo-500/40' : ''
      }`}
    >
      {/* Subtle radial glow */}
      <div
        className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br ${styles.glow} to-transparent opacity-80 blur-xl transition-opacity group-hover:opacity-100`}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {label}
          </p>
          <p className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums dark:text-white">
            {value}
          </p>
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${styles.iconWrap}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="relative mt-3 flex flex-wrap items-center gap-2">
        {trend !== undefined && trend !== null && (
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
              trend.isGood
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
            }`}
          >
            {trend.value >= 0 ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {trend.text}
          </span>
        )}
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{sublabel}</p>
      </div>
    </div>
  );
}
