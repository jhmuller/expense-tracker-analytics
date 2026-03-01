'use client';

import { useState, useMemo } from 'react';
import { X, FileText, FileJson, FileSpreadsheet, Download, Calendar, Tag } from 'lucide-react';
import { Expense, ExpenseCategory, EXPENSE_CATEGORIES } from '@/lib/types';
import { exportToCSV, exportToJSON, exportToPDF } from '@/utils/export';
import { formatCurrency } from '@/utils/currency';
import { isDateInRange } from '@/utils/date';
import { Button } from '@/components/ui/Button';

type ExportFormat = 'csv' | 'pdf' | 'json';

interface ExportModalProps {
  expenses: Expense[];
  onClose: () => void;
}

const FORMAT_OPTIONS: {
  id: ExportFormat;
  label: string;
  description: string;
  icon: React.ReactNode;
  color: string;
}[] = [
  {
    id: 'csv',
    label: 'CSV',
    description: 'Spreadsheet-compatible, works with Excel & Google Sheets',
    icon: <FileSpreadsheet className="h-5 w-5" />,
    color: 'text-green-600',
  },
  {
    id: 'pdf',
    label: 'PDF',
    description: 'Print-ready report with summary and full transaction list',
    icon: <FileText className="h-5 w-5" />,
    color: 'text-red-500',
  },
  {
    id: 'json',
    label: 'JSON',
    description: 'Machine-readable with metadata, ideal for developers',
    icon: <FileJson className="h-5 w-5" />,
    color: 'text-blue-500',
  },
];

export const ExportModal = ({ expenses, onClose }: ExportModalProps) => {
  const [format, setFormat] = useState<ExportFormat>('csv');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [category, setCategory] = useState<ExpenseCategory | ''>('');

  const filtered = useMemo(() => {
    return expenses.filter(e => {
      if (category && e.category !== category) return false;
      if (!isDateInRange(e.date, startDate || undefined, endDate || undefined)) return false;
      return true;
    });
  }, [expenses, startDate, endDate, category]);

  const total = useMemo(
    () => filtered.reduce((sum, e) => sum + e.amount, 0),
    [filtered]
  );

  const handleExport = () => {
    if (filtered.length === 0) return;
    if (format === 'csv') exportToCSV(filtered);
    else if (format === 'json') exportToJSON(filtered);
    else exportToPDF(filtered);
    onClose();
  };

  const selectedFormat = FORMAT_OPTIONS.find(f => f.id === format)!;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Download className="h-5 w-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-900">Export Expenses</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors rounded-md p-1"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-6">
          {/* Format selection */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-3">Format</p>
            <div className="grid grid-cols-3 gap-2">
              {FORMAT_OPTIONS.map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setFormat(opt.id)}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 text-center transition-all ${
                    format === opt.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <span className={opt.color}>{opt.icon}</span>
                  <span
                    className={`text-sm font-semibold ${
                      format === opt.id ? 'text-blue-700' : 'text-gray-700'
                    }`}
                  >
                    {opt.label}
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-gray-500">{selectedFormat.description}</p>
          </div>

          {/* Filters */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-3">Filters (optional)</p>
            <div className="space-y-3">
              {/* Date range */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="flex items-center gap-1 text-xs text-gray-500 mb-1">
                    <Calendar className="h-3 w-3" />
                    From
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1 text-xs text-gray-500 mb-1">
                    <Calendar className="h-3 w-3" />
                    To
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="flex items-center gap-1 text-xs text-gray-500 mb-1">
                  <Tag className="h-3 w-3" />
                  Category
                </label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value as ExpenseCategory | '')}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                >
                  <option value="">All categories</option>
                  {EXPENSE_CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="rounded-xl bg-gray-50 border border-gray-200 px-4 py-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900">
                {filtered.length} {filtered.length === 1 ? 'expense' : 'expenses'}
              </p>
              <p className="text-xs text-gray-500">will be exported</p>
            </div>
            <p className="text-lg font-bold text-gray-900">{formatCurrency(total)}</p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleExport}
            disabled={filtered.length === 0}
            className="flex-1"
          >
            <Download className="h-4 w-4 mr-2" />
            Export {selectedFormat.label}
          </Button>
        </div>
      </div>
    </div>
  );
};
