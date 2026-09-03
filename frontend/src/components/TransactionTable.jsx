import React, { useState } from 'react';
import {
  Search,
  Filter,
  Download,
  Trash2,
  Edit2,
  Calendar,
  ArrowUpRight,
  ArrowDownLeft,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  AlertCircle
} from 'lucide-react';
import { storageService } from '../services/storage';

export const TransactionTable = ({
  transactions,
  pagination,
  loading,
  filters,
  onFilterChange,
  onEdit,
  onDelete,
  onRefresh,
  userId
}) => {
  const [downloadingCsv, setDownloadingCsv] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 2,
      minimumFractionDigits: 0
    }).format(val || 0);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const handleExportCsv = () => {
    try {
      setDownloadingCsv(true);
      storageService.exportCSV(userId, filters);
    } catch (error) {
      console.error('Failed to export CSV:', error);
      alert('CSV export karne mein samasya aayi.');
    } finally {
      setDownloadingCsv(false);
    }
  };

  const hasActiveFilters =
    filters.search ||
    filters.type !== 'ALL' ||
    filters.category !== 'All' ||
    filters.startDate ||
    filters.endDate;

  const handleClearFilters = () => {
    onFilterChange({
      search: '',
      type: 'ALL',
      category: 'All',
      startDate: '',
      endDate: '',
      page: 1
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
      
      {/* Table Header & Controls */}
      <div className="p-5 border-b border-slate-100 space-y-4">
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Transaction History (Khata Ledger)
            </h3>
            <p className="text-xs text-slate-500">
              Sabhi diye aur mile hue rupaye ki list
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {hasActiveFilters && (
              <button
                onClick={handleClearFilters}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            )}

            <button
              onClick={handleExportCsv}
              disabled={downloadingCsv || transactions.length === 0}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200/80 active:scale-95 transition-all disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5 text-indigo-600" />
              <span>{downloadingCsv ? 'Exporting...' : 'Export CSV'}</span>
            </button>
          </div>
        </div>

        {/* Filter Controls Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
          
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by note, name..."
              value={filters.search}
              onChange={(e) => onFilterChange({ ...filters, search: e.target.value, page: 1 })}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs font-medium text-slate-800 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          {/* Type Filter Pills */}
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => onFilterChange({ ...filters, type: 'ALL', page: 1 })}
              className={`flex-1 py-1 text-xs font-bold rounded-lg transition-all ${
                filters.type === 'ALL'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All
            </button>
            <button
              onClick={() => onFilterChange({ ...filters, type: 'RECEIVED', page: 1 })}
              className={`flex-1 py-1 text-xs font-bold rounded-lg transition-all ${
                filters.type === 'RECEIVED'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-emerald-700 hover:text-emerald-800'
              }`}
            >
              Mile (Got)
            </button>
            <button
              onClick={() => onFilterChange({ ...filters, type: 'PAID', page: 1 })}
              className={`flex-1 py-1 text-xs font-bold rounded-lg transition-all ${
                filters.type === 'PAID'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-red-700 hover:text-red-800'
              }`}
            >
              Diye (Paid)
            </button>
          </div>

          {/* Date Filter */}
          <div className="flex items-center gap-1.5">
            <input
              type="date"
              title="From date"
              value={filters.startDate || ''}
              onChange={(e) => onFilterChange({ ...filters, startDate: e.target.value, page: 1 })}
              className="w-full px-2 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <span className="text-xs text-slate-400 font-bold">to</span>
            <input
              type="date"
              title="To date"
              value={filters.endDate || ''}
              onChange={(e) => onFilterChange({ ...filters, endDate: e.target.value, page: 1 })}
              className="w-full px-2 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={filters.category}
              onChange={(e) => onFilterChange({ ...filters, category: e.target.value, page: 1 })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="All">All Categories</option>
              <option value="Customer Payment">Customer Payment</option>
              <option value="Kirana Stock / Goods">Kirana Stock / Goods</option>
              <option value="Supplier / Wholesale">Supplier / Wholesale</option>
              <option value="Shop Rent / Kiraya">Shop Rent / Kiraya</option>
              <option value="Electricity / Bijli Bill">Electricity / Bijli Bill</option>
              <option value="Salary / Wages">Salary / Wages</option>
              <option value="Snacks & Tea">Snacks & Tea</option>
              <option value="Personal / Household">Personal / Household</option>
              <option value="Transportation">Transportation</option>
              <option value="General / Other">General / Other</option>
            </select>
          </div>

        </div>

      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Details / Party</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4 text-right">Amount</th>
              <th className="py-3 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs font-medium">
            {loading ? (
              <tr>
                <td colSpan="6" className="py-12 text-center text-slate-400">
                  <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                  <span>Loading ledger entries...</span>
                </td>
              </tr>
            ) : transactions.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-14 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-slate-700">Koi transaction nahi mili</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {hasActiveFilters ? 'Filters reset karke dekhein' : 'Naya "Maine Diye" ya "Mujhe Mile" add karein'}
                  </p>
                </td>
              </tr>
            ) : (
              transactions.map((tx) => {
                const isReceived = tx.type === 'RECEIVED';
                return (
                  <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors group">
                    
                    {/* Date */}
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      {formatDate(tx.date)}
                    </td>

                    {/* Type Badge */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                        isReceived
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}>
                        {isReceived ? (
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowDownLeft className="w-3.5 h-3.5" />
                        )}
                        {isReceived ? 'Mujhe Mile (Got)' : 'Maine Diye (Paid)'}
                      </span>
                    </td>

                    {/* Description / Party Name */}
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-800">
                        {tx.description || <span className="text-slate-400 font-normal italic">No note added</span>}
                      </p>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-semibold">
                        {tx.category || 'General'}
                      </span>
                    </td>

                    {/* Amount */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <span className={`text-sm font-extrabold ${
                        isReceived ? 'text-emerald-600' : 'text-red-600'
                      }`}>
                        {isReceived ? '+ ₹' : '- ₹'}{formatCurrency(tx.amount)}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      {deleteConfirmId === tx.id ? (
                        <div className="flex items-center justify-center gap-1.5 animate-fade-in">
                          <button
                            onClick={() => {
                              onDelete(tx.id);
                              setDeleteConfirmId(null);
                            }}
                            className="px-2 py-1 rounded bg-red-600 text-white font-bold text-[10px] hover:bg-red-700"
                          >
                            Delete
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(null)}
                            className="px-2 py-1 rounded bg-slate-200 text-slate-700 text-[10px] hover:bg-slate-300"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => onEdit(tx)}
                            title="Edit transaction"
                            className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(tx.id)}
                            title="Delete transaction"
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>

                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {pagination && pagination.totalPages > 1 && (
        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 bg-slate-50/50">
          <div>
            Showing Page <span className="font-bold text-slate-800">{pagination.page}</span> of{' '}
            <span className="font-bold text-slate-800">{pagination.totalPages}</span> ({pagination.total} total)
          </div>

          <div className="flex items-center gap-2">
            <button
              disabled={pagination.page <= 1}
              onClick={() => onFilterChange({ ...filters, page: pagination.page - 1 })}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => onFilterChange({ ...filters, page: pagination.page + 1 })}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
