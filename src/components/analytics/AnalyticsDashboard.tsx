'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Expense } from '@/lib/types';
import { TrendChart } from '@/components/charts/TrendChart';
import { ComparisonChart } from '@/components/charts/ComparisonChart';
import { ExpenseChart } from '@/components/charts/ExpenseChart';
import { InsightsPanel } from '@/components/analytics/InsightsPanel';
import { 
  BarChart3, 
  PieChart, 
  TrendingUp, 
  Lightbulb,
  Calendar,
  Filter,
  Download,
  Layers
} from 'lucide-react';

interface AnalyticsDashboardProps {
  expenses: Expense[];
}

type ViewMode = 'overview' | 'trends' | 'insights' | 'comparison';
type TimeRange = 'week' | 'month' | 'quarter' | 'year';

export const AnalyticsDashboard = ({ expenses }: AnalyticsDashboardProps) => {
  const [viewMode, setViewMode] = useState<ViewMode>('overview');
  const [timeRange, setTimeRange] = useState<TimeRange>('month');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Filter expenses based on selected filters
  const filteredExpenses = expenses.filter(expense => {
    if (selectedCategory !== 'all' && expense.category !== selectedCategory) {
      return false;
    }
    
    const expenseDate = new Date(expense.date);
    const now = new Date();
    
    switch (timeRange) {
      case 'week':
        return expenseDate >= new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      case 'month':
        return expenseDate >= new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      case 'quarter':
        return expenseDate >= new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      case 'year':
        return expenseDate >= new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
      default:
        return true;
    }
  });

  const categories = ['all', ...Array.from(new Set(expenses.map(e => e.category)))];

  const exportAnalytics = () => {
    // Implementation for exporting analytics data
    const dataStr = JSON.stringify(filteredExpenses, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `analytics-${timeRange}-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const renderViewModeContent = () => {
    switch (viewMode) {
      case 'overview':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <ExpenseChart expenses={filteredExpenses} />
            </div>
            <TrendChart expenses={filteredExpenses} timeRange="month" />
          </div>
        );
      
      case 'trends':
        return (
          <div className="space-y-6">
            <TrendChart expenses={filteredExpenses} timeRange={timeRange === 'year' ? 'quarter' : timeRange} />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <TrendChart expenses={filteredExpenses} timeRange="week" />
              <TrendChart expenses={filteredExpenses} timeRange="month" />
              <TrendChart expenses={filteredExpenses} timeRange="quarter" />
            </div>
          </div>
        );
      
      case 'comparison':
        return (
          <div className="space-y-6">
            <ComparisonChart expenses={filteredExpenses} />
          </div>
        );
      
      case 'insights':
        return <InsightsPanel expenses={filteredExpenses} />;
      
      default:
        return null;
    }
  };

  const getViewModeIcon = (mode: ViewMode) => {
    switch (mode) {
      case 'overview':
        return <Layers className="h-4 w-4" />;
      case 'trends':
        return <TrendingUp className="h-4 w-4" />;
      case 'comparison':
        return <BarChart3 className="h-4 w-4" />;
      case 'insights':
        return <Lightbulb className="h-4 w-4" />;
    }
  };

  if (expenses.length === 0) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <PieChart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Available</h3>
            <p className="text-gray-600">Add some expenses to see analytics and insights.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Analytics Header */}
      <Card>
        <CardHeader>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-2xl font-bold text-gray-900">Analytics Dashboard</CardTitle>
              <p className="text-gray-600 mt-1">
                Comprehensive insights and trends from {filteredExpenses.length} expenses
              </p>
            </div>
            
            <div className="flex items-center gap-3">
              <Button
                onClick={exportAnalytics}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Export Data
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Controls */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* View Mode Tabs */}
            <div className="flex flex-1 bg-gray-100 rounded-lg p-1">
              {(['overview', 'trends', 'comparison', 'insights'] as ViewMode[]).map((mode) => (
                <Button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  variant={viewMode === mode ? "primary" : "secondary"}
                  size="sm"
                  className="flex-1 flex items-center gap-2 capitalize"
                >
                  {getViewModeIcon(mode)}
                  {mode}
                </Button>
              ))}
            </div>

            {/* Filters */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-gray-500" />
                <Select
                  value={timeRange}
                  onChange={(e) => setTimeRange(e.target.value as TimeRange)}
                  className="min-w-32"
                >
                  <option value="week">Last Week</option>
                  <option value="month">Last Month</option>
                  <option value="quarter">Last Quarter</option>
                  <option value="year">Last Year</option>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-gray-500" />
                <Select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="min-w-32"
                >
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category === 'all' ? 'All Categories' : category}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Analytics Content */}
      <div className="min-h-96">
        {renderViewModeContent()}
      </div>

      {/* Summary Stats */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-blue-600">{filteredExpenses.length}</p>
              <p className="text-sm text-gray-600">Total Transactions</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600">
                {new Set(filteredExpenses.map(e => e.category)).size}
              </p>
              <p className="text-sm text-gray-600">Categories</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-purple-600">
                {new Set(filteredExpenses.map(e => e.date)).size}
              </p>
              <p className="text-sm text-gray-600">Active Days</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-red-600">
                ${(filteredExpenses.reduce((sum, e) => sum + e.amount, 0) / filteredExpenses.length).toFixed(0)}
              </p>
              <p className="text-sm text-gray-600">Avg Transaction</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};