import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import Toast from './components/common/Toast';
import Dashboard from './pages/Dashboard';
import Expenses from './pages/Expenses';
import AddExpense from './pages/AddExpense';
import AiInsights from './pages/AiInsights';
import BudgetSettings from './pages/BudgetSettings';
import { budgetApi } from './services/api';

function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [toast, setToast] = useState(null);
  const [budgetAlert, setBudgetAlert] = useState('normal');

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  // Auto-dismiss toast notifications
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleDataChanged = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  // Keep sidebar budget status badge synchronized
  useEffect(() => {
    budgetApi
      .get()
      .then((res) => setBudgetAlert(res.data?.alertLevel || 'normal'))
      .catch(() => {});
  }, [refreshKey]);

  return (
    <div className="flex min-h-screen bg-surface-light dark:bg-surface-dark">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        budgetAlert={budgetAlert}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header onMenuClick={() => setSidebarOpen(true)} />

        <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Routes>
            <Route
              path="/"
              element={
                <Dashboard
                  refreshKey={refreshKey}
                  onDataChanged={handleDataChanged}
                  showToast={showToast}
                />
              }
            />
            <Route
              path="/expenses"
              element={
                <Expenses
                  refreshKey={refreshKey}
                  onDataChanged={handleDataChanged}
                  showToast={showToast}
                />
              }
            />
            <Route
              path="/add"
              element={
                <AddExpense onDataChanged={handleDataChanged} showToast={showToast} />
              }
            />
            <Route path="/insights" element={<AiInsights refreshKey={refreshKey} />} />
            <Route
              path="/budget"
              element={
                <BudgetSettings
                  refreshKey={refreshKey}
                  onDataChanged={handleDataChanged}
                  showToast={showToast}
                />
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
