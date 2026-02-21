'use client';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { ExpenseSummary } from '@/lib/types';
import { formatCurrency } from '@/utils/currency';
import { DollarSign, TrendingUp, PieChart } from 'lucide-react';

interface DashboardProps {
  summary: ExpenseSummary;
}

export const Dashboard = ({ summary }: DashboardProps) => {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <DollarSign className="h-4 w-4 text-gray-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(summary.totalExpenses)}</div>
            <p className="text-xs text-gray-600">All time total</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <TrendingUp className="h-4 w-4 text-gray-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(summary.monthlyTotal)}</div>
            <p className="text-xs text-gray-600">Current month spending</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Category</CardTitle>
            <PieChart className="h-4 w-4 text-gray-600" />
          </CardHeader>
          <CardContent>
            {summary.topCategory ? (
              <>
                <div className="text-2xl font-bold">{summary.topCategory.category}</div>
                <p className="text-xs text-gray-600">{formatCurrency(summary.topCategory.amount)}</p>
              </>
            ) : (
              <div className="text-2xl font-bold">-</div>
            )}
          </CardContent>
        </Card>
      </div>

      {summary.categoryBreakdown.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Spending by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {summary.categoryBreakdown.map(item => {
                const percentage = summary.totalExpenses > 0 
                  ? (item.amount / summary.totalExpenses) * 100 
                  : 0;
                
                return (
                  <div key={item.category} className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      <span className="font-medium">{item.category}</span>
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full transition-all" 
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <div className="font-semibold">{formatCurrency(item.amount)}</div>
                      <div className="text-xs text-gray-500">{item.count} transactions</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};