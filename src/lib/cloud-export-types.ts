export interface CloudService {
  id: string;
  name: string;
  icon: string;
  connected: boolean;
  lastSync?: string;
  features: CloudServiceFeature[];
}

export interface CloudServiceFeature {
  type: 'export' | 'backup' | 'sync' | 'share';
  enabled: boolean;
}

export interface ExportTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'financial' | 'tax' | 'analysis' | 'reporting';
  fields: string[];
  filters?: ExportTemplateFilter[];
  scheduling?: boolean;
}

export interface ExportTemplateFilter {
  type: 'dateRange' | 'category' | 'amount';
  label: string;
  required: boolean;
}

export interface CloudExport {
  id: string;
  name: string;
  template: ExportTemplate;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'shared';
  progress?: number;
  createdAt: string;
  completedAt?: string;
  destination: {
    type: 'email' | 'cloud' | 'link';
    target: string;
  };
  shareLink?: string;
  analytics?: ExportAnalytics;
}

export interface ExportAnalytics {
  views: number;
  downloads: number;
  lastAccessed?: string;
  accessLog: ExportAccess[];
}

export interface ExportAccess {
  timestamp: string;
  action: 'view' | 'download' | 'share';
  location?: string;
}

export interface BackupSchedule {
  id: string;
  name: string;
  template: ExportTemplate;
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly';
  destination: CloudService;
  enabled: boolean;
  nextRun?: string;
  lastRun?: string;
}

export interface EmailRecipient {
  email: string;
  name?: string;
  type: 'to' | 'cc' | 'bcc';
}

export interface ShareableLink {
  id: string;
  url: string;
  qrCode: string;
  expiresAt?: string;
  password?: boolean;
  analytics: ExportAnalytics;
}

// Mock Cloud Services Data
export const CLOUD_SERVICES: CloudService[] = [
  {
    id: 'google-sheets',
    name: 'Google Sheets',
    icon: '📊',
    connected: true,
    lastSync: '2024-01-15T10:30:00Z',
    features: [
      { type: 'export', enabled: true },
      { type: 'sync', enabled: true },
      { type: 'share', enabled: true }
    ]
  },
  {
    id: 'dropbox',
    name: 'Dropbox',
    icon: '📁',
    connected: true,
    lastSync: '2024-01-15T08:15:00Z',
    features: [
      { type: 'backup', enabled: true },
      { type: 'export', enabled: true },
      { type: 'share', enabled: false }
    ]
  },
  {
    id: 'onedrive',
    name: 'OneDrive',
    icon: '☁️',
    connected: false,
    features: [
      { type: 'backup', enabled: false },
      { type: 'export', enabled: false },
      { type: 'sync', enabled: false }
    ]
  },
  {
    id: 'quickbooks',
    name: 'QuickBooks',
    icon: '📈',
    connected: false,
    features: [
      { type: 'export', enabled: false },
      { type: 'sync', enabled: false }
    ]
  },
  {
    id: 'notion',
    name: 'Notion',
    icon: '📝',
    connected: true,
    lastSync: '2024-01-14T16:45:00Z',
    features: [
      { type: 'export', enabled: true },
      { type: 'backup', enabled: true }
    ]
  },
  {
    id: 'slack',
    name: 'Slack',
    icon: '💬',
    connected: true,
    lastSync: '2024-01-15T12:00:00Z',
    features: [
      { type: 'share', enabled: true }
    ]
  }
];

export const EXPORT_TEMPLATES: ExportTemplate[] = [
  {
    id: 'tax-report',
    name: 'Tax Report',
    description: 'Comprehensive report for tax filing with all deductible expenses',
    icon: '🧾',
    category: 'tax',
    fields: ['date', 'description', 'category', 'amount', 'taxDeductible', 'receiptUrl'],
    filters: [
      { type: 'dateRange', label: 'Tax Year', required: true },
      { type: 'category', label: 'Deductible Categories', required: false }
    ],
    scheduling: true
  },
  {
    id: 'monthly-summary',
    name: 'Monthly Summary',
    description: 'Monthly expense overview with category breakdown and trends',
    icon: '📅',
    category: 'reporting',
    fields: ['month', 'categoryTotals', 'monthlyTrend', 'topExpenses'],
    filters: [
      { type: 'dateRange', label: 'Month Range', required: false }
    ],
    scheduling: true
  },
  {
    id: 'category-analysis',
    name: 'Category Analysis',
    description: 'Deep dive into spending patterns by category',
    icon: '🔍',
    category: 'analysis',
    fields: ['category', 'totalAmount', 'transactionCount', 'averageAmount', 'trend'],
    filters: [
      { type: 'category', label: 'Categories to Analyze', required: false },
      { type: 'dateRange', label: 'Analysis Period', required: false }
    ],
    scheduling: false
  },
  {
    id: 'budget-vs-actual',
    name: 'Budget vs Actual',
    description: 'Compare your spending against budget targets',
    icon: '🎯',
    category: 'financial',
    fields: ['category', 'budgetAmount', 'actualAmount', 'variance', 'percentage'],
    scheduling: true
  },
  {
    id: 'receipt-backup',
    name: 'Receipt Backup',
    description: 'Complete backup of all receipts and transaction data',
    icon: '📋',
    category: 'financial',
    fields: ['all'],
    scheduling: true
  },
  {
    id: 'expense-dashboard',
    name: 'Executive Dashboard',
    description: 'High-level overview for sharing with stakeholders',
    icon: '📊',
    category: 'reporting',
    fields: ['summary', 'charts', 'trends', 'insights'],
    scheduling: false
  }
];