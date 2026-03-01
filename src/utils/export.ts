import { Expense, ExpenseSummary } from '@/lib/types';
import { formatCurrency } from './currency';
import { formatDate } from './date';

export const exportToCSV = (expenses: Expense[]): void => {
  const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date));
  const headers = ['Date', 'Description', 'Category', 'Amount'];

  const csvContent = [
    headers.join(','),
    ...sorted.map(expense => [
      expense.date,
      `"${expense.description.replace(/"/g, '""')}"`,
      expense.category,
      expense.amount.toFixed(2)
    ].join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `expenses-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
};

export const exportToJSON = (expenses: Expense[], summary: ExpenseSummary): void => {
  const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date));

  const payload = {
    exportedAt: new Date().toISOString(),
    summary: {
      totalExpenses: summary.totalExpenses,
      monthlyTotal: summary.monthlyTotal,
      transactionCount: expenses.length,
      topCategory: summary.topCategory,
    },
    categoryBreakdown: summary.categoryBreakdown,
    expenses: sorted,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `expenses-${new Date().toISOString().split('T')[0]}.json`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
};

export const exportToPDF = (expenses: Expense[], summary: ExpenseSummary): void => {
  const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date));
  const exportDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric'
  });

  const categoryRows = summary.categoryBreakdown.map(item => `
    <tr>
      <td style="padding:6px 12px;">${item.category}</td>
      <td style="padding:6px 12px;text-align:right;">${item.count}</td>
      <td style="padding:6px 12px;text-align:right;">${formatCurrency(item.amount)}</td>
    </tr>
  `).join('');

  const expenseRows = sorted.map(expense => `
    <tr>
      <td style="padding:6px 12px;">${formatDate(expense.date)}</td>
      <td style="padding:6px 12px;">${expense.description}</td>
      <td style="padding:6px 12px;">${expense.category}</td>
      <td style="padding:6px 12px;text-align:right;">${formatCurrency(expense.amount)}</td>
    </tr>
  `).join('');

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Expense Report - ${exportDate}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #111; margin: 40px; }
    h1 { font-size: 24px; margin-bottom: 4px; }
    .subtitle { color: #666; font-size: 13px; margin-bottom: 32px; }
    h2 { font-size: 16px; margin: 24px 0 8px; border-bottom: 1px solid #ddd; padding-bottom: 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    thead tr { background: #f3f4f6; }
    th { padding: 8px 12px; text-align: left; font-weight: 600; }
    tbody tr:nth-child(even) { background: #f9fafb; }
    .summary-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 16px; margin-bottom: 24px; }
    .summary-card { border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; }
    .summary-card .label { font-size: 12px; color: #666; }
    .summary-card .value { font-size: 22px; font-weight: 700; margin-top: 4px; }
    @media print { body { margin: 20px; } }
  </style>
</head>
<body>
  <h1>Expense Report</h1>
  <div class="subtitle">Generated on ${exportDate} &bull; ${expenses.length} transactions</div>

  <div class="summary-grid">
    <div class="summary-card">
      <div class="label">Total Expenses</div>
      <div class="value">${formatCurrency(summary.totalExpenses)}</div>
    </div>
    <div class="summary-card">
      <div class="label">This Month</div>
      <div class="value">${formatCurrency(summary.monthlyTotal)}</div>
    </div>
    <div class="summary-card">
      <div class="label">Top Category</div>
      <div class="value">${summary.topCategory ? summary.topCategory.category : '—'}</div>
    </div>
  </div>

  <h2>Category Breakdown</h2>
  <table>
    <thead><tr><th>Category</th><th style="text-align:right">Transactions</th><th style="text-align:right">Total</th></tr></thead>
    <tbody>${categoryRows}</tbody>
  </table>

  <h2>All Transactions</h2>
  <table>
    <thead><tr><th>Date</th><th>Description</th><th>Category</th><th style="text-align:right">Amount</th></tr></thead>
    <tbody>${expenseRows}</tbody>
  </table>

  <script>window.print();</script>
</body>
</html>`;

  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
  }
};
