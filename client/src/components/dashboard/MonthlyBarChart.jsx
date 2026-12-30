import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from 'recharts';
import { useTheme } from '../../context/ThemeContext';
import { formatCurrency } from '../../utils/formatters';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const data = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-xl dark:border-white/10 dark:bg-[#141C2E]">
      <p className="text-xs font-bold text-slate-900 dark:text-white">{label}</p>
      <p className="mt-1 text-sm font-extrabold tabular-nums text-indigo-600 dark:text-indigo-400">
        {formatCurrency(data.total)}
      </p>
      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        {data.count} transaction{data.count === 1 ? '' : 's'}
      </p>
    </div>
  );
}

export default function MonthlyBarChart({ monthlyTotals = [], monthlyBudget = 0 }) {
  const { isDark } = useTheme();
  const hasAnySpend = monthlyTotals.some((m) => m.total > 0);
  const avgSpend = hasAnySpend
    ? Math.round(
        monthlyTotals.reduce((acc, m) => acc + m.total, 0) /
          Math.max(1, monthlyTotals.filter((m) => m.total > 0).length)
      )
    : 0;

  return (
    <div className="fintech-card flex h-full flex-col p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            6-Month Spending Trend
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Monthly comparison against your active budget target
          </p>
        </div>
        {hasAnySpend && (
          <div className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 tabular-nums dark:bg-white/[0.06] dark:text-slate-300">
            Avg: {formatCurrency(avgSpend)}/mo
          </div>
        )}
      </div>

      {!hasAnySpend ? (
        <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
          <div className="flex items-end gap-2">
            {[32, 54, 42, 68, 48, 60].map((h, i) => (
              <div
                key={i}
                style={{ height: `${h}px` }}
                className="w-6 rounded-t-lg bg-slate-200/80 dark:bg-white/[0.06]"
              />
            ))}
          </div>
          <p className="mt-4 text-sm font-semibold text-slate-600 dark:text-slate-300">
            No monthly history yet
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Track spending across months to spot trends automatically
          </p>
        </div>
      ) : (
        <div className="mt-6 h-[300px] w-full flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyTotals} margin={{ top: 14, right: 8, left: -12, bottom: 4 }}>
              <defs>
                <linearGradient id="currentMonthGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366F1" />
                  <stop offset="100%" stopColor="#8B5CF6" />
                </linearGradient>
                <linearGradient id="pastMonthGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={isDark ? '#334155' : '#CBD5E1'} />
                  <stop offset="100%" stopColor={isDark ? '#1E293B' : '#E2E8F0'} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="4 4"
                vertical={false}
                stroke={isDark ? 'rgba(255,255,255,0.06)' : '#E2E8F0'}
              />
              <XAxis
                dataKey="shortMonth"
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: isDark ? '#94A3B8' : '#64748B',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => formatCurrency(v, { compact: true })}
                tick={{ fill: isDark ? '#64748B' : '#94A3B8', fontSize: 11 }}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(99,102,241,0.06)' }}
              />
              {monthlyBudget > 0 && (
                <ReferenceLine
                  y={monthlyBudget}
                  stroke="#F59E0B"
                  strokeDasharray="5 5"
                  strokeWidth={1.5}
                  label={{
                    value: 'Budget',
                    position: 'insideTopRight',
                    fill: '#F59E0B',
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                />
              )}
              <Bar dataKey="total" radius={[10, 10, 4, 4]} maxBarSize={48}>
                {monthlyTotals.map((entry) => (
                  <Cell
                    key={entry.month}
                    fill={entry.isCurrent ? 'url(#currentMonthGrad)' : 'url(#pastMonthGrad)'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
