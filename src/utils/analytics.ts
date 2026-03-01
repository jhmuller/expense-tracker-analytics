import { Expense, ExpenseCategory } from '@/lib/types';
import { startOfMonth, subMonths } from 'date-fns';

export interface AnalyticsData {
  totalSpending: number;
  avgDailySpending: number;
  avgMonthlySpending: number;
  topCategory: { category: ExpenseCategory; amount: number; percentage: number } | null;
  spendingTrend: 'increasing' | 'decreasing' | 'stable';
  monthOverMonthChange: number;
  weekOverWeekChange: number;
  categoryInsights: CategoryInsight[];
  spendingPatterns: SpendingPattern[];
  budgetRecommendations: BudgetRecommendation[];
}

export interface CategoryInsight {
  category: ExpenseCategory;
  amount: number;
  percentage: number;
  trend: 'up' | 'down' | 'stable';
  changePercent: number;
  avgTransactionSize: number;
}

export interface SpendingPattern {
  pattern: string;
  description: string;
  impact: 'positive' | 'negative' | 'neutral';
  confidence: number;
}

export interface BudgetRecommendation {
  category: ExpenseCategory;
  currentSpending: number;
  recommendedBudget: number;
  reasoning: string;
  priority: 'high' | 'medium' | 'low';
}

export class ExpenseAnalytics {
  private expenses: Expense[];

  constructor(expenses: Expense[]) {
    this.expenses = expenses.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  generateAnalytics(): AnalyticsData {
    const totalSpending = this.calculateTotalSpending();
    const avgDailySpending = this.calculateAvgDailySpending();
    const avgMonthlySpending = this.calculateAvgMonthlySpending();
    const topCategory = this.getTopCategory();
    const spendingTrend = this.analyzeTrend();
    const monthOverMonthChange = this.calculateMonthOverMonthChange();
    const weekOverWeekChange = this.calculateWeekOverWeekChange();
    const categoryInsights = this.generateCategoryInsights();
    const spendingPatterns = this.identifySpendingPatterns();
    const budgetRecommendations = this.generateBudgetRecommendations();

    return {
      totalSpending,
      avgDailySpending,
      avgMonthlySpending,
      topCategory,
      spendingTrend,
      monthOverMonthChange,
      weekOverWeekChange,
      categoryInsights,
      spendingPatterns,
      budgetRecommendations
    };
  }

  private calculateTotalSpending(): number {
    return this.expenses.reduce((sum, expense) => sum + expense.amount, 0);
  }

  private calculateAvgDailySpending(): number {
    if (this.expenses.length === 0) return 0;
    
    const firstExpenseDate = new Date(this.expenses[0].date);
    const lastExpenseDate = new Date(this.expenses[this.expenses.length - 1].date);
    const daysDiff = Math.max(1, Math.ceil((lastExpenseDate.getTime() - firstExpenseDate.getTime()) / (1000 * 60 * 60 * 24)));
    
    return this.calculateTotalSpending() / daysDiff;
  }

  private calculateAvgMonthlySpending(): number {
    const monthlyTotals = this.getMonthlyTotals();
    if (monthlyTotals.length === 0) return 0;
    
    const total = monthlyTotals.reduce((sum, month) => sum + month.amount, 0);
    return total / monthlyTotals.length;
  }

  private getTopCategory(): { category: ExpenseCategory; amount: number; percentage: number } | null {
    if (this.expenses.length === 0) return null;

    const categoryTotals = this.getCategoryTotals();
    const topEntry = Object.entries(categoryTotals).reduce((max, [category, amount]) => 
      amount > max.amount ? { category: category as ExpenseCategory, amount } : max,
      { category: 'Other' as ExpenseCategory, amount: 0 }
    );

    const totalSpending = this.calculateTotalSpending();
    const percentage = totalSpending > 0 ? (topEntry.amount / totalSpending) * 100 : 0;

    return {
      category: topEntry.category,
      amount: topEntry.amount,
      percentage
    };
  }

  private analyzeTrend(): 'increasing' | 'decreasing' | 'stable' {
    const monthlyTotals = this.getMonthlyTotals();
    if (monthlyTotals.length < 2) return 'stable';

    const recentMonths = monthlyTotals.slice(-3);
    if (recentMonths.length < 2) return 'stable';

    const firstHalf = recentMonths.slice(0, Math.floor(recentMonths.length / 2));
    const secondHalf = recentMonths.slice(Math.floor(recentMonths.length / 2));

    const avgFirst = firstHalf.reduce((sum, month) => sum + month.amount, 0) / firstHalf.length;
    const avgSecond = secondHalf.reduce((sum, month) => sum + month.amount, 0) / secondHalf.length;

    const changePercent = ((avgSecond - avgFirst) / avgFirst) * 100;

    if (changePercent > 10) return 'increasing';
    if (changePercent < -10) return 'decreasing';
    return 'stable';
  }

  private calculateMonthOverMonthChange(): number {
    const monthlyTotals = this.getMonthlyTotals();
    if (monthlyTotals.length < 2) return 0;

    const current = monthlyTotals[monthlyTotals.length - 1].amount;
    const previous = monthlyTotals[monthlyTotals.length - 2].amount;

    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  }

  private calculateWeekOverWeekChange(): number {
    const now = new Date();
    const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

    const currentWeek = this.expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate >= lastWeek && expenseDate <= now;
    }).reduce((sum, expense) => sum + expense.amount, 0);

    const previousWeek = this.expenses.filter(expense => {
      const expenseDate = new Date(expense.date);
      return expenseDate >= twoWeeksAgo && expenseDate < lastWeek;
    }).reduce((sum, expense) => sum + expense.amount, 0);

    if (previousWeek === 0) return currentWeek > 0 ? 100 : 0;
    return ((currentWeek - previousWeek) / previousWeek) * 100;
  }

  private generateCategoryInsights(): CategoryInsight[] {
    const categoryTotals = this.getCategoryTotals();
    const totalSpending = this.calculateTotalSpending();
    
    return Object.entries(categoryTotals).map(([category, amount]) => {
      const categoryExpenses = this.expenses.filter(e => e.category === category);
      const avgTransactionSize = amount / categoryExpenses.length;
      const percentage = totalSpending > 0 ? (amount / totalSpending) * 100 : 0;
      
      // Calculate trend by comparing last 2 months
      const trend = this.calculateCategoryTrend(category as ExpenseCategory);
      
      return {
        category: category as ExpenseCategory,
        amount,
        percentage,
        trend: trend.direction,
        changePercent: trend.changePercent,
        avgTransactionSize
      };
    }).sort((a, b) => b.amount - a.amount);
  }

  private calculateCategoryTrend(category: ExpenseCategory): { direction: 'up' | 'down' | 'stable', changePercent: number } {
    const now = new Date();
    const thisMonth = startOfMonth(now);
    const lastMonth = startOfMonth(subMonths(now, 1));
    
    const thisMonthAmount = this.expenses
      .filter(e => e.category === category && new Date(e.date) >= thisMonth)
      .reduce((sum, e) => sum + e.amount, 0);
    
    const lastMonthAmount = this.expenses
      .filter(e => e.category === category && 
        new Date(e.date) >= lastMonth && 
        new Date(e.date) < thisMonth)
      .reduce((sum, e) => sum + e.amount, 0);
    
    if (lastMonthAmount === 0) {
      return { direction: thisMonthAmount > 0 ? 'up' : 'stable', changePercent: 0 };
    }
    
    const changePercent = ((thisMonthAmount - lastMonthAmount) / lastMonthAmount) * 100;
    
    return {
      direction: changePercent > 5 ? 'up' : changePercent < -5 ? 'down' : 'stable',
      changePercent
    };
  }

  private identifySpendingPatterns(): SpendingPattern[] {
    const patterns: SpendingPattern[] = [];
    
    // Weekend vs weekday spending pattern
    const weekendSpending = this.getWeekendVsWeekdaySpending();
    if (weekendSpending.weekendRatio > 0.4) {
      patterns.push({
        pattern: 'High Weekend Spending',
        description: `${(weekendSpending.weekendRatio * 100).toFixed(0)}% of spending occurs on weekends`,
        impact: 'neutral',
        confidence: 0.8
      });
    }

    // Large transaction pattern
    const avgTransaction = this.calculateTotalSpending() / this.expenses.length;
    const largeTransactions = this.expenses.filter(e => e.amount > avgTransaction * 3);
    if (largeTransactions.length > this.expenses.length * 0.1) {
      patterns.push({
        pattern: 'Frequent Large Purchases',
        description: `${largeTransactions.length} transactions are significantly above average`,
        impact: 'negative',
        confidence: 0.7
      });
    }

    // Category concentration
    const topCategory = this.getTopCategory();
    if (topCategory && topCategory.percentage > 60) {
      patterns.push({
        pattern: 'Category Concentration',
        description: `${topCategory.percentage.toFixed(0)}% of spending is in ${topCategory.category}`,
        impact: 'negative',
        confidence: 0.9
      });
    }

    return patterns;
  }

  private getWeekendVsWeekdaySpending(): { weekendRatio: number, weekendAmount: number, weekdayAmount: number } {
    let weekendAmount = 0;
    let weekdayAmount = 0;

    this.expenses.forEach(expense => {
      const date = new Date(expense.date);
      const dayOfWeek = date.getDay();
      
      if (dayOfWeek === 0 || dayOfWeek === 6) { // Sunday or Saturday
        weekendAmount += expense.amount;
      } else {
        weekdayAmount += expense.amount;
      }
    });

    const total = weekendAmount + weekdayAmount;
    const weekendRatio = total > 0 ? weekendAmount / total : 0;

    return { weekendRatio, weekendAmount, weekdayAmount };
  }

  private generateBudgetRecommendations(): BudgetRecommendation[] {
    const categoryInsights = this.generateCategoryInsights();
    
    return categoryInsights.map(insight => {
      let recommendedBudget = insight.amount;
      let reasoning = '';
      let priority: 'high' | 'medium' | 'low' = 'medium';

      if (insight.trend === 'up' && insight.changePercent > 20) {
        recommendedBudget = insight.amount * 0.9;
        reasoning = `Spending increased by ${insight.changePercent.toFixed(0)}% - consider reducing by 10%`;
        priority = 'high';
      } else if (insight.percentage > 50) {
        recommendedBudget = insight.amount * 0.85;
        reasoning = `Category represents ${insight.percentage.toFixed(0)}% of total spending - consider diversifying`;
        priority = 'high';
      } else if (insight.avgTransactionSize > 100 && insight.category !== 'Bills') {
        recommendedBudget = insight.amount * 0.95;
        reasoning = `High average transaction size ($${insight.avgTransactionSize.toFixed(0)}) - look for savings`;
        priority = 'medium';
      } else {
        recommendedBudget = insight.amount * 1.05;
        reasoning = 'Current spending appears reasonable';
        priority = 'low';
      }

      return {
        category: insight.category,
        currentSpending: insight.amount,
        recommendedBudget: Math.max(0, recommendedBudget),
        reasoning,
        priority
      };
    });
  }

  private getCategoryTotals(): Record<string, number> {
    return this.expenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
      return acc;
    }, {} as Record<string, number>);
  }

  private getMonthlyTotals(): { month: string, amount: number }[] {
    const monthlyMap = this.expenses.reduce((acc, expense) => {
      const monthKey = expense.date.substring(0, 7); // YYYY-MM
      acc[monthKey] = (acc[monthKey] || 0) + expense.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(monthlyMap)
      .map(([month, amount]) => ({ month, amount }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }
}