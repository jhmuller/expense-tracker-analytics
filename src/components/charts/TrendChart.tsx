'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Expense } from '@/lib/types';
import { formatCurrency } from '@/utils/currency';
import { format, startOfMonth, eachDayOfInterval, subDays } from 'date-fns';

interface TrendChartProps {
  expenses: Expense[];
  timeRange: 'week' | 'month' | 'quarter';
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; payload: { count: number } }>;
  label?: string;
}

const CustomTooltip = ({ active, payload, label }: TooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-300 rounded-lg shadow-lg p-3">
        <p className="text-gray-900 font-medium">{label}</p>
        <p className="text-blue-600">
          Amount: {formatCurrency(payload[0].value)}
        </p>
        <p className="text-gray-600 text-sm">
          {payload[0].payload.count} transaction(s)
        </p>
      </div>
    );
  }
  return null;
};

export const TrendChart = ({ expenses, timeRange }: TrendChartProps) => {
  const generateTrendData = () => {
    const now = new Date();
    let dates: Date[] = [];
    let formatString = '';
    
    switch (timeRange) {
      case 'week':
        dates = eachDayOfInterval({
          start: subDays(now, 6),
          end: now
        });
        formatString = 'EEE';
        break;
      case 'month':
        dates = Array.from({ length: 30 }, (_, i) => subDays(now, 29 - i));
        formatString = 'MMM dd';
        break;
      case 'quarter':
        dates = Array.from({ length: 12 }, (_, i) => {
          const date = new Date();
          date.setMonth(date.getMonth() - (11 - i));
          return startOfMonth(date);
        });
        formatString = 'MMM yyyy';
        break;
    }

    return dates.map(date => {
      const dateKey = timeRange === 'quarter' 
        ? format(date, 'yyyy-MM')
        : format(date, 'yyyy-MM-dd');
      
      const dayExpenses = expenses.filter(expense => {
        if (timeRange === 'quarter') {
          return expense.date.startsWith(dateKey);
        }
        return expense.date === dateKey;
      });
      
      const total = dayExpenses.reduce((sum, expense) => sum + expense.amount, 0);
      
      return {
        date: format(date, formatString),
        amount: total,
        count: dayExpenses.length
      };
    });
  };

  const trendData = generateTrendData();


  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Spending Trend - {timeRange === 'week' ? 'Last 7 Days' : 
                           timeRange === 'month' ? 'Last 30 Days' : 
                           'Last 12 Months'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={trendData}>
            <defs>
              <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis tickFormatter={(value) => `$${value}`} />
            <Tooltip content={<CustomTooltip />} />
            <Area 
              type="monotone" 
              dataKey="amount" 
              stroke="#3b82f6" 
              fillOpacity={1} 
              fill="url(#colorAmount)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};