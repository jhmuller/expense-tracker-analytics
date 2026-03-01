'use client';

import { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Expense, ExpenseCategory, EXPENSE_CATEGORIES } from '@/lib/types';
import { exportToCSV, exportToJSON, exportToPDF } from '@/utils/export';
import { formatCurrency } from '@/utils/currency';
import { isDateInRange, getCurrentMonth } from '@/utils/date';
import { Download, FileText, FileJson, File, X } from 'lucide-react';

type ExportFormat = 'csv' | 'json' | 'pdf';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

const FORMAT_OPTIONS: { id: ExportFormat; label: string; description: string; icon: React.ElementType }[] = [
  { id: 'csv', label: 'CSV', description: 'Spreadsheet-compatible format', icon: FileText },
  { id: 'json', label: 'JSON', description: 'With metadata and category summary', icon: FileJson },
  { id: 'pdf', label: 'PDF', description: 'Styled printable report', icon: File },
];

export const ExportModal = ({ isOpen, onClose, expenses }: ExportModalProps) => {
  const [format, setFormat] = useState<ExportFormat>('csv');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [category, setCategory] = useState<ExpenseCategory | ''>('');

  const currentMonth = getCurrentMonth();

  const filtered = useMemo(() => {
    return expenses.filter(expense => {
      if (category && expense.category !== category) return false;
      if (!isDateInRange(expense.date, startDate || undefined, endDate || undefined)) return false;
      return true;
    });
  }, [expenses, category, startDate, endDate]);

  const total = useMemo(
    () => filtered.reduce((sum, e) => sum + e.amount, 0),
    [filtered]
  );

  const getSummaryForExport = () => {
    const categoryBreakdown = filtered.reduce((acc, expense) => {
      const existing = acc.find(item => item.category === expense.category);
      if (existing) {
        existing.amount += expense.amount;
        existing.count += 1;
      } else {
        acc.push({ category: expense.category, amount: expense.amount, count: 1 });
      }
      return acc;
    }, [] as { category: ExpenseCategory; amount: number; count: number }[]);

    categoryBreakdown.sort((a, b) => b.amount - a.amount);

    const monthlyExpenses = filtered.filter(e =>
      isDateInRange(e.date, currentMonth.start, currentMonth.end)
    );

    return {
      totalExpenses: total,
      monthlyTotal: monthlyExpenses.reduce((sum, e) => sum + e.amount, 0),
      topCategory: categoryBreakdown[0] ?? null,
      categoryBreakdown,
    };
  };

  const handleExport = () => {
    if (filtered.length === 0) return;
    const summary = getSummaryForExport();
    if (format === 'csv') exportToCSV(filtered);
    else if (format === 'json') exportToJSON(filtered, summary);
    else exportToPDF(filtered, summary);
    onClose();
  };

  const setThisMonth = () => {
    setStartDate(currentMonth.start);
    setEndDate(currentMonth.end);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <Card className="w-full max-w-lg mx-4 shadow-2xl">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5 text-blue-600" />
            Export Expenses
          </CardTitle>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-5 w-5" />
          </button>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Format Picker */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Format</p>
            <div className="grid grid-cols-3 gap-3">
              {FORMAT_OPTIONS.map(opt => {
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.id}
                    onClick={() => setFormat(opt.id)}
                    className={`flex flex-col items-center gap-1 p-3 rounded-lg border-2 transition-colors text-center ${
                      format === opt.id
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-gray-200 hover:border-gray-300 text-gray-600'
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                    <span className="text-sm font-semibold">{opt.label}</span>
                    <span className="text-xs text-gray-500 leading-tight">{opt.description}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date Filters */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-gray-700">Date Range</p>
              <button
                onClick={setThisMonth}
                className="text-xs text-blue-600 hover:underline"
              >
                This month
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                placeholder="Start date"
              />
              <Input
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                placeholder="End date"
              />
            </div>
          </div>

          {/* Category Filter */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Category</p>
            <Select
              value={category}
              onChange={e => setCategory(e.target.value as ExpenseCategory | '')}
            >
              <option value="">All categories</option>
              {EXPENSE_CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </Select>
          </div>

          {/* Live Summary */}
          <div className="bg-gray-50 rounded-lg p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Transactions to export</p>
              <p className="text-2xl font-bold text-gray-900">{filtered.length}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Total amount</p>
              <p className="text-2xl font-bold text-blue-600">{formatCurrency(total)}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              onClick={handleExport}
              disabled={filtered.length === 0}
              className="flex-1 flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Export {format.toUpperCase()}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
