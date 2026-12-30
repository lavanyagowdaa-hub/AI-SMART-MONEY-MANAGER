import { Menu, Sun, Moon, Plus, Sparkles } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';

const PAGE_TITLES = {
  '/': {
    title: 'Financial Overview',
    subtitle: 'Track cashflow, budget alerts, and AI savings advice',
  },
  '/expenses': {
    title: 'Expense Ledger',
    subtitle: 'Search, filter, sort, edit, and audit every transaction',
  },
  '/add': {
    title: 'Add New Expense',
    subtitle: 'Log a purchase with instant budget impact preview',
  },
  '/insights': {
    title: 'AI Budget Advisor',
    subtitle: 'Personalized spending intelligence & saving strategies',
  },
  '/budget': {
    title: 'Budget Settings',
    subtitle: 'Configure monthly limits and automated overspend alerts',
  },
};

export default function Header({ onMenuClick }) {
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const meta = PAGE_TITLES[location.pathname] || PAGE_TITLES['/'];

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200/70 bg-white/80 px-4 backdrop-blur-xl dark:border-white/[0.06] dark:bg-[#080C15]/80 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-lg">
            {meta.title}
          </h1>
          <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
            {meta.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={() => navigate('/insights')}
          className="hidden items-center gap-1.5 rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500/25 md:inline-flex"
        >
          <Sparkles className="h-3.5 w-3.5" />
          AI Advice
        </button>

        <button
          onClick={toggleTheme}
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.05] dark:text-amber-300 dark:hover:bg-white/10"
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <button
          onClick={() => navigate('/add')}
          className="btn-primary px-3.5 py-2 text-xs sm:px-4 sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Add Expense</span>
          <span className="sm:hidden">Add</span>
        </button>
      </div>
    </header>
  );
}
