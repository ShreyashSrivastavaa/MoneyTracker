import React, { useState, useEffect } from 'react';
import { X, ArrowDownLeft, ArrowUpRight, IndianRupee, Calendar, Tag, FileText, Check } from 'lucide-react';
import confetti from 'canvas-confetti';

const CATEGORIES = [
  'Customer Payment',
  'Kirana Stock / Goods',
  'Supplier / Wholesale',
  'Shop Rent / Kiraya',
  'Electricity / Bijli Bill',
  'Salary / Wages',
  'Snacks & Tea',
  'Personal / Household',
  'Transportation',
  'General / Other'
];

export const TransactionModal = ({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  defaultType = 'RECEIVED'
}) => {
  const [type, setType] = useState(defaultType);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Customer Payment');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setType(initialData.type || 'RECEIVED');
      setAmount(initialData.amount ? String(initialData.amount) : '');
      setCategory(initialData.category || 'General / Other');
      setDescription(initialData.description || '');
      setDate(
        initialData.date
          ? new Date(initialData.date).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0]
      );
    } else {
      setType(defaultType);
      setAmount('');
      setCategory(defaultType === 'RECEIVED' ? 'Customer Payment' : 'Kirana Stock / Goods');
      setDescription('');
      setDate(new Date().toISOString().split('T')[0]);
    }
    setError('');
  }, [initialData, defaultType, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!amount || isNaN(amount) || Number(amount) <= 0) {
      setError('Kripya sahi amount enter karein (greater than 0).');
      return;
    }

    try {
      setLoading(true);
      await onSubmit({
        type,
        amount: parseFloat(amount),
        category,
        description,
        date: new Date(date).toISOString()
      });

      // Joyful celebratory confetti on receiving payments
      if (type === 'RECEIVED' && !initialData) {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 }
        });
      }

      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Transaction save nahi ho paya. Dobara koshish karein.');
    } finally {
      setLoading(false);
    }
  };

  const isReceived = type === 'RECEIVED';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header with Type Selector */}
        <div className={`p-6 border-b transition-colors ${
          isReceived ? 'bg-emerald-50/70 border-emerald-100' : 'bg-red-50/70 border-red-100'
        }`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">
              {initialData ? 'Edit Entry (Badlav Karein)' : 'Nayi Entry Karein (Add Khata)'}
            </h2>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/80 hover:bg-white text-slate-500 hover:text-slate-700 flex items-center justify-center shadow-xs transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Toggle Type Buttons */}
          <div className="grid grid-cols-2 gap-2 bg-slate-200/70 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => {
                setType('RECEIVED');
                if (!initialData) setCategory('Customer Payment');
              }}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl font-bold text-sm transition-all ${
                isReceived
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30 scale-[1.02]'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>Mujhe Mile (Received)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setType('PAID');
                if (!initialData) setCategory('Kirana Stock / Goods');
              }}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl font-bold text-sm transition-all ${
                !isReceived
                  ? 'bg-red-600 text-white shadow-md shadow-red-600/30 scale-[1.02]'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ArrowDownLeft className="w-4 h-4" />
              <span>Maine Diye (Paid)</span>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1">
          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              {error}
            </div>
          )}

          {/* Amount Input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Amount (Kitne Rupees?) <span className="text-red-500">*</span>
            </label>
            <div className="relative rounded-2xl border-2 border-slate-200 focus-within:border-indigo-600 transition-colors bg-white overflow-hidden shadow-xs">
              <span className={`absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold ${
                isReceived ? 'text-emerald-600' : 'text-red-600'
              }`}>
                ₹
              </span>
              <input
                type="number"
                step="any"
                min="0"
                placeholder="0.00"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                autoFocus
                className="w-full pl-11 pr-4 py-3 text-2xl font-extrabold text-slate-900 outline-none placeholder:text-slate-300"
              />
            </div>
          </div>

          {/* Category Dropdown */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-indigo-600" />
              Category (Kis Cheez Ke Liye?)
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm font-semibold text-slate-800 outline-none transition-all"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Party Name / Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-indigo-600" />
              Customer / Vendor / Note (Kisko diya ya kisse mila?)
            </label>
            <input
              type="text"
              placeholder="e.g. Ramesh Bhai (Rice 5kg), Rohit Kirana, Bijli Bill"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm text-slate-800 outline-none transition-all placeholder:text-slate-400"
            />
          </div>

          {/* Date Picker */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-indigo-600" />
              Date (Tareekh)
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm text-slate-800 outline-none transition-all"
            />
          </div>

          {/* Footer Save Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3.5 px-4 rounded-xl text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2 active:scale-98 transition-all disabled:opacity-60 ${
                isReceived
                  ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200'
                  : 'bg-red-600 hover:bg-red-700 shadow-red-200'
              }`}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>{initialData ? 'Update Karein' : isReceived ? 'Save Entry (Mujhe Mile)' : 'Save Entry (Maine Diye)'}</span>
                </>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
