import { Expense, CATEGORY_ICONS } from '@/lib/types';
import { formatCurrency } from './currency';
import { formatDate } from './date';

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function dateStamp() {
  return new Date().toISOString().split('T')[0];
}

export const exportToCSV = (expenses: Expense[]): void => {
  const headers = ['Date', 'Description', 'Category', 'Amount'];

  const csvContent = [
    headers.join(','),
    ...expenses
      .sort((a, b) => b.date.localeCompare(a.date))
      .map(expense =>
        [
          expense.date,
          `"${expense.description.replace(/"/g, '""')}"`,
          expense.category,
          expense.amount.toFixed(2),
        ].join(',')
      ),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, `expenses-${dateStamp()}.csv`);
};

export const exportToJSON = (expenses: Expense[]): void => {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  const categoryBreakdown = expenses.reduce(
    (acc, e) => {
      acc[e.category] = (acc[e.category] ?? 0) + e.amount;
      return acc;
    },
    {} as Record<string, number>
  );

  const payload = {
    exportedAt: new Date().toISOString(),
    summary: {
      count: expenses.length,
      total: parseFloat(total.toFixed(2)),
      categoryBreakdown,
    },
    expenses: expenses
      .sort((a, b) => b.date.localeCompare(a.date))
      .map(({ id, date, description, category, amount, createdAt }) => ({
        id,
        date,
        description,
        category,
        amount,
        createdAt,
      })),
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  downloadBlob(blob, `expenses-${dateStamp()}.json`);
};

export const exportToPDF = (expenses: Expense[]): void => {
  const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date));
  const total = sorted.reduce((sum, e) => sum + e.amount, 0);
  const average = sorted.length ? total / sorted.length : 0;

  const categoryTotals = sorted.reduce(
    (acc, e) => {
      acc[e.category] = (acc[e.category] ?? 0) + e.amount;
      return acc;
    },
    {} as Record<string, number>
  );

  const categoryRows = Object.entries(categoryTotals)
    .sort(([, a], [, b]) => b - a)
    .map(
      ([cat, amt]) => `
      <tr>
        <td>${CATEGORY_ICONS[cat as keyof typeof CATEGORY_ICONS] ?? ''} ${cat}</td>
        <td class="amount">${formatCurrency(amt)}</td>
        <td class="amount">${total > 0 ? ((amt / total) * 100).toFixed(1) : '0.0'}%</td>
      </tr>`
    )
    .join('');

  const expenseRows = sorted
    .map(
      e => `
      <tr>
        <td>${formatDate(e.date)}</td>
        <td>${e.description}</td>
        <td>${CATEGORY_ICONS[e.category]} ${e.category}</td>
        <td class="amount">${formatCurrency(e.amount)}</td>
      </tr>`
    )
    .join('');

  const generatedOn = new Date().toLocaleDateString('en-US', { dateStyle: 'long' });

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Expense Report – ${dateStamp()}</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif;
      color: #111827;
      padding: 48px 56px;
      font-size: 14px;
      line-height: 1.5;
    }
    .header { margin-bottom: 36px; }
    .header h1 { font-size: 26px; font-weight: 700; color: #1d4ed8; }
    .header p  { color: #6b7280; margin-top: 4px; }
    .stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      margin-bottom: 36px;
    }
    .stat {
      background: #f9fafb;
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      padding: 16px 20px;
    }
    .stat-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; color: #6b7280; }
    .stat-value { font-size: 22px; font-weight: 700; margin-top: 4px; color: #111827; }
    section { margin-bottom: 36px; }
    section h2 { font-size: 15px; font-weight: 600; color: #374151; margin-bottom: 10px; }
    table { width: 100%; border-collapse: collapse; }
    thead th {
      text-align: left;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #6b7280;
      border-bottom: 2px solid #e5e7eb;
      padding: 8px 12px;
    }
    tbody td { padding: 10px 12px; border-bottom: 1px solid #f3f4f6; }
    tbody tr:last-child td { border-bottom: none; }
    .amount { text-align: right; font-variant-numeric: tabular-nums; }
    .total-row td {
      font-weight: 700;
      border-top: 2px solid #e5e7eb;
      background: #f9fafb;
      padding: 10px 12px;
    }
    .footer { margin-top: 40px; color: #9ca3af; font-size: 12px; text-align: center; }
    @media print { body { padding: 20px 24px; } }
  </style>
</head>
<body>
  <div class="header">
    <h1>Expense Report</h1>
    <p>Generated on ${generatedOn}</p>
  </div>

  <div class="stats">
    <div class="stat">
      <div class="stat-label">Total Spent</div>
      <div class="stat-value">${formatCurrency(total)}</div>
    </div>
    <div class="stat">
      <div class="stat-label">Transactions</div>
      <div class="stat-value">${sorted.length}</div>
    </div>
    <div class="stat">
      <div class="stat-label">Average</div>
      <div class="stat-value">${formatCurrency(average)}</div>
    </div>
  </div>

  <section>
    <h2>Category Breakdown</h2>
    <table>
      <thead>
        <tr>
          <th>Category</th>
          <th class="amount">Total</th>
          <th class="amount">Share</th>
        </tr>
      </thead>
      <tbody>
        ${categoryRows}
        <tr class="total-row">
          <td>Total</td>
          <td class="amount">${formatCurrency(total)}</td>
          <td class="amount">100%</td>
        </tr>
      </tbody>
    </table>
  </section>

  <section>
    <h2>All Transactions</h2>
    <table>
      <thead>
        <tr>
          <th>Date</th>
          <th>Description</th>
          <th>Category</th>
          <th class="amount">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${expenseRows}
        <tr class="total-row">
          <td colspan="3">Total</td>
          <td class="amount">${formatCurrency(total)}</td>
        </tr>
      </tbody>
    </table>
  </section>

  <div class="footer">Expense Tracker · ${dateStamp()}</div>
</body>
</html>`;

  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 400);
  }
};
