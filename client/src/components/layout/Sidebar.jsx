import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  Receipt,
  Sparkles,
  SlidersHorizontal,
  X,
  TrendingUp,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/expenses', label: 'Expenses', icon: Receipt },
  { to: '/add', label: 'Add Expense', icon: PlusCircle },
  { to: '/insights', label: 'AI Insights', icon: Sparkles, badge: 'AI' },
  { to: '/budget', label: 'Budget Settings', icon: SlidersHorizontal },
];

export default function Sidebar({ isOpen, onClose, budgetAlert }) {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col border-r border-slate-200/80 bg-white transition-transform duration-300 ease-out dark:border-white/[0.07] dark:bg-[#0C1220] lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand mark */}
        <div className="flex h-16 items-center justify-between border-b border-slate-200/70 px-5 dark:border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-emerald-400 text-white shadow-glow">
              <TrendingUp className="h-5 w-5" strokeWidth={2.5} />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
                SmartMoney <span className="text-indigo-600 dark:text-indigo-400">AI</span>
              </p>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Personal Finance OS
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 space-y-1.5 px-3.5 py-5">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Workspace
          </p>
          {NAV_ITEMS.map(({ to, label, icon: Icon, end, badge }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-150 ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600/10 to-violet-600/10 text-indigo-700 ring-1 ring-indigo-500/20 dark:from-indigo-500/20 dark:to-violet-500/15 dark:text-indigo-200 dark:ring-indigo-400/25'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.05] dark:hover:text-slate-100'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`h-[18px] w-[18px] transition-colors ${
                        isActive
                          ? 'text-indigo-600 dark:text-indigo-400'
                          : 'text-slate-400 group-hover:text-slate-700 dark:text-slate-500 dark:group-hover:text-slate-200'
                      }`}
                    />
                    {label}
                  </span>
                  {badge && (
                    <span className="rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 px-2 py-0.5 text-[10px] font-bold tracking-wide text-white">
                      {badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom mini status card */}
        <div className="p-4">
          <div className="relative overflow-hidden rounded-2xl border border-indigo-200/70 bg-gradient-to-br from-indigo-50 via-white to-violet-50 p-4 dark:border-indigo-500/20 dark:from-indigo-500/15 dark:via-[#11192c] dark:to-violet-500/10">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-700 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              AI Advisor Active
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {budgetAlert === 'exceeded'
                ? 'Alert: Your monthly budget has been exceeded. Check AI Insights to cut leaks.'
                : budgetAlert === 'warning'
                  ? 'Warning: Over 80% of budget used. Pace spending carefully this week.'
                  : 'Tracking expenses, burn rate & category trends in real time.'}
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
