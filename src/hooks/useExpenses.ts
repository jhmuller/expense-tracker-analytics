import { useState, useEffect } from 'react';
import { Expense, ExpenseFilters, ExpenseSummary, ExpenseCategory } from '@/lib/types';
import { storage } from '@/lib/storage';
import { isDateInRange, getCurrentMonth } from '@/utils/date';

export const useExpenses = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadExpenses = () => {
      try {
        const storedExpenses = storage.getExpenses();
        setExpenses(storedExpenses);
      } catch (error) {
        console.error('Failed to load expenses:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadExpenses();
  }, []);

  const addExpense = (expense: Expense) => {
    storage.addExpense(expense);
    setExpenses(storage.getExpenses());
  };

  const updateExpense = (expense: Expense) => {
    storage.updateExpense(expense);
    setExpenses(storage.getExpenses());
  };

  const deleteExpense = (id: string) => {
    storage.deleteExpense(id);
    setExpenses(storage.getExpenses());
  };

  const filterExpenses = (filters: ExpenseFilters): Expense[] => {
    return expenses.filter(expense => {
      if (filters.category && expense.category !== filters.category) {
        return false;
      }

      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        if (!expense.description.toLowerCase().includes(searchTerm)) {
          return false;
        }
      }

      if (!isDateInRange(expense.date, filters.startDate, filters.endDate)) {
        return false;
      }

      return true;
    });
  };

  const getExpenseSummary = (): ExpenseSummary => {
    const currentMonth = getCurrentMonth();
    const monthlyExpenses = expenses.filter(expense => 
      isDateInRange(expense.date, currentMonth.start, currentMonth.end)
    );

    const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const monthlyTotal = monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0);

    const categoryBreakdown = expenses.reduce((acc, expense) => {
      const existing = acc.find(item => item.category === expense.category);
      if (existing) {
        existing.amount += expense.amount;
        existing.count += 1;
      } else {
        acc.push({
          category: expense.category,
          amount: expense.amount,
          count: 1,
        });
      }
      return acc;
    }, [] as { category: ExpenseCategory; amount: number; count: number }[]);

    categoryBreakdown.sort((a, b) => b.amount - a.amount);

    const topCategory = categoryBreakdown.length > 0 ? categoryBreakdown[0] : null;

    return {
      totalExpenses,
      monthlyTotal,
      topCategory,
      categoryBreakdown,
    };
  };

  return {
    expenses,
    isLoading,
    addExpense,
    updateExpense,
    deleteExpense,
    filterExpenses,
    getExpenseSummary,
  };
};