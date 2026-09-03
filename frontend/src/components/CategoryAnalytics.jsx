import React from 'react';
import { PieChart, TrendingUp, Tag } from 'lucide-react';

export const CategoryAnalytics = ({ categoryStats = [] }) => {
  if (!categoryStats || categoryStats.length === 0) {
    return null;
  }

  // Calculate total expense & total income for percentages
  const paidCategories = categoryStats.filter(c => c.type === 'PAID');
  const totalPaid = paidCategories.reduce((acc, curr) => acc + (curr._sum.amount || 0), 0);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 0,
      minimumFractionDigits: 0
    }).format(val || 0);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-soft p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <PieChart className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900">Kharcha by Category (Expense Breakdown)</h4>
            <p className="text-[11px] text-slate-500">Kahan kitna paisa kharch hua</p>
          </div>
        </div>
      </div>

      {paidCategories.length === 0 ? (
        <p className="text-xs text-slate-400 py-4 text-center">Abhi tak koi kharcha record nahi hua.</p>
      ) : (
        <div className="space-y-3">
          {paidCategories.slice(0, 5).map((item, index) => {
            const amount = item._sum.amount || 0;
            const percentage = totalPaid > 0 ? Math.round((amount / totalPaid) * 100) : 0;

            const colors = [
              'bg-red-500',
              'bg-amber-500',
              'bg-indigo-500',
              'bg-purple-500',
              'bg-sky-500',
              'bg-rose-500'
            ];
            const colorClass = colors[index % colors.length];

            return (
              <div key={`${item.category}-${item.type}`} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700 flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${colorClass}`} />
                    {item.category}
                  </span>
                  <div className="text-right">
                    <span className="font-extrabold text-slate-900">₹{formatCurrency(amount)}</span>
                    <span className="text-slate-400 ml-1.5 text-[10px]">({percentage}%)</span>
                  </div>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${colorClass} transition-all duration-500`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
