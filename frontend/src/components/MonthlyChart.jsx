import React from 'react';
import { BarChart3, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

export const MonthlyChart = ({ trends = [] }) => {
  if (!trends || trends.length === 0) {
    return null;
  }

  // Find max value for relative bar heights
  const maxVal = Math.max(
    ...trends.flatMap(t => [t.received, t.paid]),
    100
  );

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 0,
      notation: 'compact',
      compactDisplay: 'short'
    }).format(val || 0);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-soft p-5">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900">Monthly Cash Flow</h4>
            <p className="text-[11px] text-slate-500">Mahine ka Mile vs Diye hisaab</p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-bold">
          <span className="flex items-center gap-1 text-emerald-600">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" />
            Mile
          </span>
          <span className="flex items-center gap-1 text-red-600">
            <span className="w-2.5 h-2.5 rounded-xs bg-red-500" />
            Diye
          </span>
        </div>
      </div>

      <div className="grid grid-cols-6 gap-2 sm:gap-4 items-end h-40 pt-4 border-b border-slate-100 pb-2">
        {trends.map((item, idx) => {
          const receivedHeight = Math.max(Math.round((item.received / maxVal) * 100), 4);
          const paidHeight = Math.max(Math.round((item.paid / maxVal) * 100), 4);

          return (
            <div key={idx} className="flex flex-col items-center h-full justify-end group">
              
              {/* Bars Group */}
              <div className="w-full flex items-end justify-center gap-1 sm:gap-1.5 h-full">
                
                {/* Received Bar */}
                <div
                  title={`Received: ₹${item.received}`}
                  style={{ height: `${receivedHeight}%` }}
                  className="w-full max-w-[16px] bg-emerald-500 group-hover:bg-emerald-600 rounded-t-md transition-all relative flex flex-col justify-start items-center"
                />

                {/* Paid Bar */}
                <div
                  title={`Paid: ₹${item.paid}`}
                  style={{ height: `${paidHeight}%` }}
                  className="w-full max-w-[16px] bg-red-500 group-hover:bg-red-600 rounded-t-md transition-all relative flex flex-col justify-start items-center"
                />

              </div>

              {/* Month label */}
              <span className="text-[10px] sm:text-xs font-bold text-slate-500 mt-2 truncate w-full text-center">
                {item.month.split(' ')[0]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
