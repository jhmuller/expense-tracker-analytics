'use client';

import { useState } from 'react';
import { useExpenses } from '@/hooks/useExpenses';
import { Header } from '@/components/layout/Header';
import { ExpenseForm } from '@/components/forms/ExpenseForm';
import { ExpenseList } from '@/components/ExpenseList';
import { Dashboard } from '@/components/Dashboard';
import { ExpenseChart } from '@/components/charts/ExpenseChart';
import { AnalyticsDashboard } from '@/components/analytics/AnalyticsDashboard';
import { Expense } from '@/lib/types';

export default function Home() {
  const { expenses, isLoading, addExpense, updateExpense, deleteExpense, getExpenseSummary } = useExpenses();
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  const handleAddExpense = (expense: Expense) => {
    addExpense(expense);
  };

  const handleEditExpense = (expense: Expense) => {
    updateExpense(expense);
    setEditingExpense(null);
  };

  const handleDeleteExpense = (id: string) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      deleteExpense(id);
    }
  };

  const summary = getExpenseSummary();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header expenses={expenses} />
      
      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="space-y-12">
          <Dashboard summary={summary} expenses={expenses} />
          
          <ExpenseForm
            onSubmit={editingExpense ? handleEditExpense : handleAddExpense}
            initialData={editingExpense || undefined}
            onCancel={editingExpense ? () => setEditingExpense(null) : undefined}
          />
          
          <ExpenseList
            expenses={expenses}
            onEdit={setEditingExpense}
            onDelete={handleDeleteExpense}
          />
          
          {expenses.length > 0 && (
            <div className="space-y-12">
              <ExpenseChart expenses={expenses} />
              <AnalyticsDashboard expenses={expenses} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}