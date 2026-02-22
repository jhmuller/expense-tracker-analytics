'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { CloudExportHub } from '@/components/CloudExportHub';
import { Expense, ExpenseSummary } from '@/lib/types';
import { formatCurrency } from '@/utils/currency';
import { DollarSign, TrendingUp, PieChart, Cloud, Zap, Share2 } from 'lucide-react';

interface DashboardProps {
  summary: ExpenseSummary;
  expenses: Expense[];
}

export const Dashboard = ({ summary, expenses }: DashboardProps) => {
  const [isCloudExportOpen, setIsCloudExportOpen] = useState(false);

  return (
    <div className="space-y-8">
      {/* Header with Cloud Export */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Overview of your expense data and cloud integrations</p>
        </div>
        
        {/* Cloud Export Button */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>3 services connected</span>
            </div>
            <span>•</span>
            <span>{expenses.length} records ready</span>
          </div>
          
          <Button 
            onClick={() => setIsCloudExportOpen(true)}
            className="bg-gradient-to-r from-blue-600 via-purple-600 to-blue-700 hover:from-blue-700 hover:via-purple-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all duration-200"
          >
            <div className="flex items-center gap-2">
              <div className="relative">
                <Cloud className="h-5 w-5" />
                <Zap className="h-3 w-3 absolute -top-1 -right-1 text-yellow-300" />
              </div>
              <span className="font-medium">Cloud Export Hub</span>
              <Share2 className="h-4 w-4" />
            </div>
          </Button>
        </div>
      </div>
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

      {/* Cloud Export Hub */}
      <CloudExportHub
        isOpen={isCloudExportOpen}
        onClose={() => setIsCloudExportOpen(false)}
        expenses={expenses}
      />
    </div>
  );
};