import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Store, LogOut, User, PlusCircle, ArrowDownLeft, ArrowUpRight } from 'lucide-react';

export const Navbar = ({ onOpenTransactionModal, onLogoClick }) => {
  const { user, logout } = useAuth();

  const handleLogoClick = () => {
    if (onLogoClick) {
      onLogoClick();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand Logo & Name */}
          <button
            type="button"
            onClick={handleLogoClick}
            className="flex items-center gap-3 text-left group cursor-pointer focus:outline-none transition-transform active:scale-95"
            title="Go to Home / Dashboard"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-indigo-200 group-hover:shadow-indigo-300 transition-all">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg text-slate-900 tracking-tight group-hover:text-indigo-600 transition-colors">
                  Khata<span className="text-indigo-600 group-hover:text-indigo-700">Book</span>
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Kirana Store
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium hidden sm:block">
                {user?.businessName || 'Daily Money & Ledger Tracker'}
              </p>
            </div>
          </button>

          {/* Center / Action buttons on desktop */}
          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={() => onOpenTransactionModal('PAID')}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 text-sm font-semibold transition-all active:scale-95"
            >
              <ArrowDownLeft className="w-4 h-4 text-red-600" />
              <span>Maine Diye (Paid)</span>
            </button>
            <button
              onClick={() => onOpenTransactionModal('RECEIVED')}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 text-sm font-semibold transition-all active:scale-95"
            >
              <ArrowUpRight className="w-4 h-4 text-emerald-600" />
              <span>Mujhe Mile (Received)</span>
            </button>
          </div>

          {/* User Profile & Logout */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5 bg-slate-100 hover:bg-slate-200/80 px-3 py-1.5 rounded-xl transition-colors">
              <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                {user?.name ? user.name.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[120px]">
                  {user?.name || 'Shopkeeper'}
                </p>
                <p className="text-[10px] text-slate-500 truncate max-w-[120px]">
                  {user?.email}
                </p>
              </div>
            </div>

            <button
              onClick={logout}
              title="Log out"
              className="p-2 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
