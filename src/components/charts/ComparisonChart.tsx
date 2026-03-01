'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Expense } from '@/lib/types';
import { formatCurrency } from '@/utils/currency';
import { format, startOfMonth, subMonths } from 'date-fns';

interface ComparisonChartProps {
  expenses: Expense[];
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ dataKey: string; value: number; color: string }>;
  label?: string;
}

const CustomTooltip = ({ active, payload, label }: TooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-300 rounded-lg shadow-lg p-3">
        <p className="text-gray-900 font-medium mb-2">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm" style={{ color: entry.color }}>
            {entry.dataKey}: {formatCurrency(entry.value)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export const ComparisonChart = ({ expenses }: ComparisonChartProps) => {
  const generateComparisonData = () => {
    const months = Array.from({ length: 6 }, (_, i) => {
      const date = subMonths(new Date(), i);
      return startOfMonth(date);
    }).reverse();

    return months.map(monthDate => {
      const monthKey = format(monthDate, 'yyyy-MM');
      const monthName = format(monthDate, 'MMM yyyy');
      
      const monthExpenses = expenses.filter(expense => 
        expense.date.startsWith(monthKey)
      );

      const categoryTotals = monthExpenses.reduce((acc, expense) => {
        acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
        return acc;
      }, {} as Record<string, number>);

      return {
        month: monthName,
        Food: categoryTotals.Food || 0,
        Transportation: categoryTotals.Transportation || 0,
        Entertainment: categoryTotals.Entertainment || 0,
        Shopping: categoryTotals.Shopping || 0,
        Bills: categoryTotals.Bills || 0,
        Other: categoryTotals.Other || 0,
        total: Object.values(categoryTotals).reduce((sum, val) => sum + val, 0)
      };
    });
  };

  const comparisonData = generateComparisonData();


  const COLORS = {
    Food: '#ef4444',
    Transportation: '#f59e0b',
    Entertainment: '#8b5cf6',
    Shopping: '#10b981',
    Bills: '#3b82f6',
    Other: '#6b7280'
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Category Comparison - Last 6 Months</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={comparisonData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis tickFormatter={(value) => `$${value}`} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            {Object.entries(COLORS).map(([category, color]) => (
              <Bar key={category} dataKey={category} fill={color} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};