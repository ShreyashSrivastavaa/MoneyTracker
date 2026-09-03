import React, { useState, useEffect, useCallback } from 'react';
import { storageService } from '../services/storage';
import { useAuth } from '../context/AuthContext';
import { Navbar } from '../components/Navbar';
import { StatCards } from '../components/StatCards';
import { TransactionTable } from '../components/TransactionTable';
import { TransactionModal } from '../components/TransactionModal';
import { CategoryAnalytics } from '../components/CategoryAnalytics';
import { MonthlyChart } from '../components/MonthlyChart';
import { RefreshCw, ArrowUpRight, ArrowDownLeft, Sparkles } from 'lucide-react';

export const Dashboard = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [categoryStats, setCategoryStats] = useState([]);
  const [monthlyTrends, setMonthlyTrends] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 15, totalPages: 1 });

  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingTransactions, setLoadingTransactions] = useState(true);

  // Filters
  const [filters, setFilters] = useState({
    search: '',
    type: 'ALL',
    category: 'All',
    startDate: '',
    endDate: '',
    page: 1
  });

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('RECEIVED');
  const [editingTransaction, setEditingTransaction] = useState(null);

  // Fetch Dashboard Stats directly from LocalStorage
  const fetchDashboardStats = useCallback(() => {
    if (!user) return;
    setLoadingStats(true);
    const data = storageService.getDashboardStats(user.id);
    setSummary(data.summary);
    setCategoryStats(data.categoryStats);
    setMonthlyTrends(data.monthlyTrends);
    setLoadingStats(false);
  }, [user]);

  // Fetch Transactions List directly from LocalStorage
  const fetchTransactions = useCallback(() => {
    if (!user) return;
    setLoadingTransactions(true);
    const data = storageService.getTransactions(user.id, filters);
    setTransactions(data.transactions);
    setPagination(data.pagination);
    setLoadingTransactions(false);
  }, [user, filters]);

  useEffect(() => {
    fetchDashboardStats();
  }, [fetchDashboardStats]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handleOpenAddModal = (type = 'RECEIVED') => {
    setEditingTransaction(null);
    setModalType(type);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (transaction) => {
    setEditingTransaction(transaction);
    setModalType(transaction.type);
    setIsModalOpen(true);
  };

  const handleTransactionSubmit = async (transactionData) => {
    if (editingTransaction) {
      storageService.updateTransaction(editingTransaction.id, transactionData);
    } else {
      storageService.createTransaction(user.id, transactionData);
    }
    // Refresh both views
    fetchDashboardStats();
    fetchTransactions();
  };

  const handleDeleteTransaction = (id) => {
    storageService.deleteTransaction(id);
    fetchDashboardStats();
    fetchTransactions();
  };

  const handleRefreshAll = () => {
    fetchDashboardStats();
    fetchTransactions();
  };

  const handleGoHome = () => {
    setFilters({
      search: '',
      type: 'ALL',
      category: 'All',
      startDate: '',
      endDate: '',
      page: 1
    });
    setIsModalOpen(false);
    setEditingTransaction(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    handleRefreshAll();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Navbar */}
      <Navbar
        onOpenTransactionModal={handleOpenAddModal}
        onLogoClick={handleGoHome}
      />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        
        {/* Top Summary & Actions */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Khata Dashboard
              </h1>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                <Sparkles className="w-3 h-3 text-indigo-600" />
                Local Cache (Offline Ready)
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              Kirana Store cashflow, daily ledger & customer transactions
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (window.confirm('Kya aap sach me sabhi transactions delete karke khata reset karna chahte hain?')) {
                  storageService.clearAllTransactions(user?.id);
                  handleRefreshAll();
                }
              }}
              title="Reset All Transactions"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold shadow-xs transition-colors"
            >
              <span>Reset Khata (0)</span>
            </button>
            <button
              onClick={handleRefreshAll}
              title="Refresh Data"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold shadow-xs transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>

        {/* 3 Metric Cards (Net Balance, Received, Paid) */}
        <StatCards
          summary={summary}
          onOpenModal={handleOpenAddModal}
        />

        {/* Analytics Grid: Category breakdown & Monthly trends */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <MonthlyChart trends={monthlyTrends} />
          <CategoryAnalytics categoryStats={categoryStats} />
        </div>

        {/* Transaction History & Filter Table */}
        <TransactionTable
          transactions={transactions}
          pagination={pagination}
          loading={loadingTransactions}
          filters={filters}
          onFilterChange={setFilters}
          onEdit={handleOpenEditModal}
          onDelete={handleDeleteTransaction}
          onRefresh={fetchTransactions}
          userId={user?.id}
        />

      </main>

      {/* Add / Edit Transaction Modal */}
      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleTransactionSubmit}
        initialData={editingTransaction}
        defaultType={modalType}
      />

      {/* Floating Action Button (FAB) on Mobile */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-2 md:hidden z-30">
        <button
          onClick={() => handleOpenAddModal('RECEIVED')}
          aria-label="Add Received Transaction"
          className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/40 active:scale-95"
        >
          <ArrowUpRight className="w-6 h-6" />
        </button>
        <button
          onClick={() => handleOpenAddModal('PAID')}
          aria-label="Add Paid Transaction"
          className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg shadow-red-600/40 active:scale-95"
        >
          <ArrowDownLeft className="w-6 h-6" />
        </button>
      </div>

    </div>
  );
};
