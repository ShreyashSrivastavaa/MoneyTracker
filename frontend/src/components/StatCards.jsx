import React from 'react';
import { ArrowUpRight, ArrowDownLeft, Wallet, TrendingUp, IndianRupee, Activity } from 'lucide-react';

export const StatCards = ({ summary, onOpenModal }) => {
  const {
    totalReceived = 0,
    totalPaid = 0,
    netBalance = 0,
    countReceived = 0,
    countPaid = 0,
    totalTransactions = 0
  } = summary || {};

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 2,
      minimumFractionDigits: 0
    }).format(val || 0);
  };

  const isNetPositive = netBalance >= 0;

  return (
    <div className="space-y-4">
      {/* 3 Main Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
        
        {/* 1. Net Balance */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-soft relative overflow-hidden group hover:border-indigo-200 transition-all">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/50 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
          
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-indigo-600" />
              Net Balance (Bacha Paisa)
            </span>
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
              isNetPositive 
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              {isNetPositive ? 'In Profit / Surplus' : 'Negative Deficit'}
            </span>
          </div>

          <div className="flex items-baseline gap-1.5 my-1">
            <span className="text-2xl font-bold text-slate-400">₹</span>
            <span className={`text-3xl lg:text-4xl font-extrabold tracking-tight ${
              isNetPositive ? 'text-slate-900' : 'text-red-600'
            }`}>
              {formatCurrency(Math.abs(netBalance))}
            </span>
            {netBalance < 0 && (
              <span className="text-sm font-bold text-red-600">(Deficit)</span>
            )}
          </div>

          <p className="text-xs text-slate-500 mt-3 flex items-center gap-1">
            <Activity className="w-3.5 h-3.5 text-indigo-500" />
            Total {totalTransactions} entries recorded
          </p>
        </div>

        {/* 2. Total Received (Mujhe Mile) */}
        <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-soft relative overflow-hidden group hover:border-emerald-300 transition-all">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
          
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
              <div className="w-6 h-6 rounded-lg bg-emerald-100 flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4 text-emerald-600" />
              </div>
              Total Received (Mile / Jama)
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {countReceived} Entries
            </span>
          </div>

          <div className="flex items-baseline gap-1.5 my-1">
            <span className="text-2xl font-bold text-emerald-500">₹</span>
            <span className="text-3xl lg:text-4xl font-extrabold text-emerald-600 tracking-tight">
              {formatCurrency(totalReceived)}
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <p className="text-xs text-emerald-700/80 font-medium">
              Customer payments & cash-in
            </p>
            <button
              onClick={() => onOpenModal('RECEIVED')}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-100/70 hover:bg-emerald-100 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1"
            >
              + Add Mile
            </button>
          </div>
        </div>

        {/* 3. Total Paid (Maine Diye) */}
        <div className="bg-white rounded-2xl p-6 border border-red-100 shadow-soft relative overflow-hidden group hover:border-red-300 transition-all">
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-50 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
          
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-red-700 flex items-center gap-1.5">
              <div className="w-6 h-6 rounded-lg bg-red-100 flex items-center justify-center">
                <ArrowDownLeft className="w-4 h-4 text-red-600" />
              </div>
              Total Paid (Diye / Kharcha)
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
              {countPaid} Entries
            </span>
          </div>

          <div className="flex items-baseline gap-1.5 my-1">
            <span className="text-2xl font-bold text-red-500">₹</span>
            <span className="text-3xl lg:text-4xl font-extrabold text-red-600 tracking-tight">
              {formatCurrency(totalPaid)}
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <p className="text-xs text-red-700/80 font-medium">
              Suppliers, bills & expenses
            </p>
            <button
              onClick={() => onOpenModal('PAID')}
              className="text-xs font-bold text-red-700 hover:text-red-800 bg-red-100/70 hover:bg-red-100 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1"
            >
              + Add Diye
            </button>
          </div>
        </div>

      </div>

      {/* Mobile Quick Action Buttons Bar */}
      <div className="grid grid-cols-2 gap-3 md:hidden pt-2">
        <button
          onClick={() => onOpenModal('PAID')}
          className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-md shadow-red-200 active:scale-95 transition-all"
        >
          <ArrowDownLeft className="w-5 h-5" />
          <span>Maine Diye (Paid)</span>
        </button>
        <button
          onClick={() => onOpenModal('RECEIVED')}
          className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-200 active:scale-95 transition-all"
        >
          <ArrowUpRight className="w-5 h-5" />
          <span>Mujhe Mile (Got)</span>
        </button>
      </div>
    </div>
  );
};
