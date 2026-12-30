import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { getCategoryMeta } from '../../constants/categories';
import { formatCurrency } from '../../utils/formatters';

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-xl dark:border-white/10 dark:bg-[#141C2E]">
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
        <span className="text-xs font-bold text-slate-900 dark:text-white">{item.category}</span>
      </div>
      <p className="mt-1 text-sm font-extrabold tabular-nums text-slate-900 dark:text-white">
        {formatCurrency(item.total)}{' '}
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          ({item.percentage}%)
        </span>
      </p>
      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        {item.count} transaction{item.count === 1 ? '' : 's'}
      </p>
    </div>
  );
}

export default function CategoryPieChart({ categoryWise = [], totalSpent = 0 }) {
  const activeData = categoryWise
    .filter((item) => item.total > 0)
    .map((item) => ({
      ...item,
      color: getCategoryMeta(item.category).color,
    }))
    .sort((a, b) => b.total - a.total);

  return (
    <div className="fintech-card flex h-full flex-col p-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Category Breakdown
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            This month&apos;s distribution across categories
          </p>
        </div>
      </div>

      {activeData.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
          <div className="h-28 w-28 rounded-full border-[10px] border-dashed border-slate-200 dark:border-white/10" />
          <p className="mt-4 text-sm font-semibold text-slate-600 dark:text-slate-300">
            No category data yet
          </p>
          <p className="mt-1 text-xs text-slate-400">Add expenses to visualize your spending split</p>
        </div>
      ) : (
        <div className="mt-4 flex flex-1 flex-col items-center gap-4">
          <div className="relative h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={activeData}
                  dataKey="total"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={90}
                  paddingAngle={3}
                  cornerRadius={6}
                  stroke="none"
                >
                  {activeData.map((entry) => (
                    <Cell key={entry.category} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            {/* Center label */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Total
              </span>
              <span className="text-lg font-extrabold tabular-nums text-slate-900 dark:text-white">
                {formatCurrency(totalSpent, { compact: true })}
              </span>
            </div>
          </div>

          {/* Interactive-style legend */}
          <div className="w-full space-y-2">
            {activeData.map((item) => (
              <div
                key={item.category}
                className="flex items-center justify-between rounded-xl px-2.5 py-1.5 text-xs transition hover:bg-slate-50 dark:hover:bg-white/[0.04]"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {item.category}
                  </span>
                </div>
                <div className="flex items-center gap-3 tabular-nums">
                  <span className="font-medium text-slate-400">{item.percentage}%</span>
                  <span className="min-w-[68px] text-right font-bold text-slate-900 dark:text-white">
                    {formatCurrency(item.total)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
