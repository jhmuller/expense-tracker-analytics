'use client';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Expense } from '@/lib/types';
import { ExpenseAnalytics, AnalyticsData } from '@/utils/analytics';
import { formatCurrency } from '@/utils/currency';
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Lightbulb, Target } from 'lucide-react';

interface InsightsPanelProps {
  expenses: Expense[];
}

export const InsightsPanel = ({ expenses }: InsightsPanelProps) => {
  const analytics = new ExpenseAnalytics(expenses);
  const data: AnalyticsData = analytics.generateAnalytics();

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-red-500" />;
      case 'down':
        return <TrendingDown className="h-4 w-4 text-green-500" />;
      default:
        return <div className="h-4 w-4 bg-gray-400 rounded-full" />;
    }
  };

  const getPatternIcon = (impact: 'positive' | 'negative' | 'neutral') => {
    switch (impact) {
      case 'positive':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'negative':
        return <AlertTriangle className="h-5 w-5 text-red-500" />;
      default:
        return <Lightbulb className="h-5 w-5 text-blue-500" />;
    }
  };

  const getPriorityColor = (priority: 'high' | 'medium' | 'low') => {
    switch (priority) {
      case 'high':
        return 'border-l-red-500 bg-red-50';
      case 'medium':
        return 'border-l-yellow-500 bg-yellow-50';
      default:
        return 'border-l-green-500 bg-green-50';
    }
  };

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Daily</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(data.avgDailySpending)}
                </p>
              </div>
              <div className="text-blue-600">
                <Target className="h-8 w-8" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Monthly Avg</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(data.avgMonthlySpending)}
                </p>
              </div>
              <div className="text-green-600">
                <Target className="h-8 w-8" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Month Change</p>
                <p className={`text-2xl font-bold ${data.monthOverMonthChange >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {data.monthOverMonthChange >= 0 ? '+' : ''}{data.monthOverMonthChange.toFixed(1)}%
                </p>
              </div>
              <div className={data.monthOverMonthChange >= 0 ? 'text-red-600' : 'text-green-600'}>
                {data.monthOverMonthChange >= 0 ? 
                  <TrendingUp className="h-8 w-8" /> : 
                  <TrendingDown className="h-8 w-8" />
                }
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Spending Trend</p>
                <p className={`text-lg font-bold capitalize ${
                  data.spendingTrend === 'increasing' ? 'text-red-600' :
                  data.spendingTrend === 'decreasing' ? 'text-green-600' :
                  'text-gray-600'
                }`}>
                  {data.spendingTrend}
                </p>
              </div>
              <div className="text-purple-600">
                <TrendingUp className="h-8 w-8" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Category Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.categoryInsights.slice(0, 5).map((insight) => (
              <div key={insight.category} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  {getTrendIcon(insight.trend)}
                  <div>
                    <p className="font-medium text-gray-900">{insight.category}</p>
                    <p className="text-sm text-gray-600">
                      Avg: {formatCurrency(insight.avgTransactionSize)} • {insight.percentage.toFixed(1)}% of total
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{formatCurrency(insight.amount)}</p>
                  <p className={`text-sm ${insight.trend === 'up' ? 'text-red-600' : insight.trend === 'down' ? 'text-green-600' : 'text-gray-600'}`}>
                    {insight.changePercent !== 0 && (
                      `${insight.changePercent > 0 ? '+' : ''}${insight.changePercent.toFixed(1)}%`
                    )}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Spending Patterns */}
      <Card>
        <CardHeader>
          <CardTitle>Spending Patterns</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.spendingPatterns.map((pattern, index) => (
              <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                {getPatternIcon(pattern.impact)}
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{pattern.pattern}</p>
                  <p className="text-sm text-gray-600 mt-1">{pattern.description}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                    <span className="text-xs text-gray-500">
                      Confidence: {(pattern.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {data.spendingPatterns.length === 0 && (
              <p className="text-gray-500 text-center py-4">No significant patterns detected</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Budget Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Budget Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data.budgetRecommendations.slice(0, 5).map((recommendation) => (
              <div key={recommendation.category} className={`border-l-4 p-4 rounded-r-lg ${getPriorityColor(recommendation.priority)}`}>
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-medium text-gray-900">{recommendation.category}</h4>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    recommendation.priority === 'high' ? 'bg-red-100 text-red-800' :
                    recommendation.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {recommendation.priority} priority
                  </span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-600">Current: {formatCurrency(recommendation.currentSpending)}</span>
                  <span className="text-sm font-medium text-gray-900">
                    Recommended: {formatCurrency(recommendation.recommendedBudget)}
                  </span>
                </div>
                <p className="text-sm text-gray-700">{recommendation.reasoning}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};