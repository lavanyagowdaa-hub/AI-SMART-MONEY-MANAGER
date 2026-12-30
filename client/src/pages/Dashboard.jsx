import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Wallet,
  PiggyBank,
  TrendingDown,
  Receipt,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { expenseApi } from '../services/api';
import { formatCurrency } from '../utils/formatters';
import StatCard from '../components/dashboard/StatCard';
import BudgetProgressBanner from '../components/dashboard/BudgetProgressBanner';
import CategoryPieChart from '../components/dashboard/CategoryPieChart';
import MonthlyBarChart from '../components/dashboard/MonthlyBarChart';
import RecentTransactions from '../components/dashboard/RecentTransactions';
import QuickInsightBox from '../components/dashboard/QuickInsightBox';
import { DashboardSkeleton } from '../components/common/LoadingSkeleton';
import EmptyState from '../components/common/EmptyState';

export default function Dashboard({ refreshKey, onDataChanged, showToast }) {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [aiData, setAiData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [seeding, setSeeding] = useState(false);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [summaryRes, aiRes] = await Promise.all([
        expenseApi.getSummary(),
        expenseApi.getAiInsight(),
      ]);
      setSummary(summaryRes.data);
      setAiData(aiRes.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard, refreshKey]);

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

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="fintech-card flex flex-col items-center justify-center p-12 text-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
          <AlertCircle className="h-7 w-7" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          Couldn&apos;t load dashboard
        </h3>
        <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">{error}</p>
        <button onClick={fetchDashboard} className="btn-primary mt-5">
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    );
  }

  const hasAnyTransactions = (summary?.allTimeTransactions || 0) > 0;
  const remaining = summary?.remainingBalance ?? 0;
  const remainingTone =
    summary?.alertLevel === 'exceeded'
      ? 'rose'
      : summary?.alertLevel === 'warning'
        ? 'amber'
        : 'emerald';

  const momChange = summary?.monthOverMonthChange ?? 0;

  return (
    <div className="animate-fade-in space-y-6">
      {/* Subtle month label + greeting */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            {summary?.currentMonthLabel}
          </p>
          <h2 className="mt-0.5 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
            Welcome back! Here&apos;s your money pulse.
          </h2>
        </div>
        <button
          onClick={fetchDashboard}
          className="btn-secondary px-3 py-2 text-xs"
          title="Refresh data"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {/* 4 Top KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Spent This Month"
          value={formatCurrency(summary?.totalSpent)}
          sublabel={
            summary?.lastMonthSpent > 0
              ? `vs ${formatCurrency(summary.lastMonthSpent)} last month`
              : 'Current billing cycle'
          }
          icon={TrendingDown}
          tone={summary?.alertLevel === 'exceeded' ? 'rose' : 'indigo'}
          trend={
            summary?.lastMonthSpent > 0
              ? {
                  value: momChange,
                  text: `${Math.abs(momChange)}%`,
                  isGood: momChange <= 0,
                }
              : null
          }
        />

        <StatCard
          label="Monthly Budget"
          value={formatCurrency(summary?.monthlyBudget)}
          sublabel="Click to edit budget limit"
          icon={Wallet}
          tone="violet"
          onClick={() => navigate('/budget')}
        />

        <StatCard
          label="Remaining Balance"
          value={formatCurrency(remaining)}
          sublabel={
            remaining < 0
              ? 'Exceeded monthly cap'
              : `${(100 - Math.min(100, summary?.budgetUsedPercent || 0)).toFixed(0)}% of budget left`
          }
          icon={PiggyBank}
          tone={remainingTone}
        />

        <StatCard
          label="Total Transactions"
          value={summary?.totalTransactions ?? 0}
          sublabel={
            summary?.totalTransactions > 0
              ? `Avg ${formatCurrency(summary.averageTransaction)} per txn`
              : 'No transactions logged'
          }
          icon={Receipt}
          tone="emerald"
          onClick={() => navigate('/expenses')}
        />
      </div>

      {/* Budget Progress Banner with 80% warning / 100% alert */}
      <BudgetProgressBanner
        totalSpent={summary?.totalSpent || 0}
        monthlyBudget={summary?.monthlyBudget || 0}
        percentUsed={summary?.budgetUsedPercent || 0}
      />

      {!hasAnyTransactions ? (
        <EmptyState
          title="No expenses yet"
          description="Your AI Money Manager is ready. Add your first expense or load 6 months of realistic demo data to preview all charts, budget alerts, and AI insights immediately."
          onAddExpense={() => navigate('/add')}
          onLoadDemo={handleLoadDemo}
          loadingDemo={seeding}
        />
      ) : (
        <>
          {/* Charts Row */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <CategoryPieChart
                categoryWise={summary?.categoryWise || []}
                totalSpent={summary?.totalSpent || 0}
              />
            </div>
            <div className="lg:col-span-7">
              <MonthlyBarChart
                monthlyTotals={summary?.monthlyTotals || []}
                monthlyBudget={summary?.monthlyBudget || 0}
              />
            </div>
          </div>

          {/* Bottom Row: Recent 5 Transactions + AI Quick Advisor Box */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <RecentTransactions transactions={summary?.recentTransactions || []} />
            </div>
            <div className="lg:col-span-5">
              <QuickInsightBox aiData={aiData} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
