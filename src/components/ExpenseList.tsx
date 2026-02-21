'use client';

import { useState } from 'react';
import { Expense, ExpenseFilters, EXPENSE_CATEGORIES } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { formatCurrency } from '@/utils/currency';
import { formatDate } from '@/utils/date';
import { Edit2, Trash2, Search } from 'lucide-react';

interface ExpenseListProps {
  expenses: Expense[];
  onEdit?: (expense: Expense) => void;
  onDelete?: (id: string) => void;
}

export const ExpenseList = ({ expenses, onEdit, onDelete }: ExpenseListProps) => {
  const [filters, setFilters] = useState<ExpenseFilters>({});

  const filteredExpenses = expenses.filter(expense => {
    if (filters.category && expense.category !== filters.category) {
      return false;
    }

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      if (!expense.description.toLowerCase().includes(searchTerm)) {
        return false;
      }
    }

    if (filters.startDate && expense.date < filters.startDate) {
      return false;
    }

    if (filters.endDate && expense.date > filters.endDate) {
      return false;
    }

    return true;
  });

  const sortedExpenses = [...filteredExpenses].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const handleFilterChange = (key: keyof ExpenseFilters, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value || undefined,
    }));
  };

  const clearFilters = () => {
    setFilters({});
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Expenses ({filteredExpenses.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Search expenses..."
                value={filters.search || ''}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="pl-9"
              />
            </div>

            <Select
              value={filters.category || ''}
              onChange={(e) => handleFilterChange('category', e.target.value)}
            >
              <option value="">All Categories</option>
              {EXPENSE_CATEGORIES.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </Select>

            <Input
              type="date"
              value={filters.startDate || ''}
              onChange={(e) => handleFilterChange('startDate', e.target.value)}
              placeholder="Start date"
            />

            <Input
              type="date"
              value={filters.endDate || ''}
              onChange={(e) => handleFilterChange('endDate', e.target.value)}
              placeholder="End date"
            />
          </div>

          {Object.keys(filters).some(key => filters[key as keyof ExpenseFilters]) && (
            <Button variant="outline" size="sm" onClick={clearFilters}>
              Clear Filters
            </Button>
          )}

          {sortedExpenses.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              {expenses.length === 0 ? 'No expenses found. Add your first expense above!' : 'No expenses match your filters.'}
            </div>
          ) : (
            <div className="space-y-4">
              {sortedExpenses.map(expense => (
                <div
                  key={expense.id}
                  className="flex items-center justify-between p-6 border border-gray-200 rounded-lg hover:bg-gray-50"
                >
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium text-gray-900">{expense.description}</h3>
                      <span className="font-semibold text-lg">{formatCurrency(expense.amount)}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                      <span className="bg-gray-100 px-2 py-1 rounded-full">{expense.category}</span>
                      <span>{formatDate(expense.date)}</span>
                    </div>
                  </div>
                  
                  {(onEdit || onDelete) && (
                    <div className="flex items-center gap-2 ml-4">
                      {onEdit && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onEdit(expense)}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                      )}
                      {onDelete && (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => onDelete(expense.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};