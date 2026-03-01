'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { ExportModal } from '@/components/ExportModal';
import { Expense } from '@/lib/types';
import { Download, DollarSign, Moon } from 'lucide-react';

interface HeaderProps {
  expenses: Expense[];
}

export const Header = ({ expenses }: HeaderProps) => {
  const [isExportOpen, setIsExportOpen] = useState(false);

  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <DollarSign className="h-8 w-8 text-blue-600" />
              <h1 className="ml-2 text-xl font-semibold text-gray-900">
                Expense Tracker
              </h1>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Moon className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                onClick={() => setIsExportOpen(true)}
                disabled={expenses.length === 0}
              >
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </div>
      </header>

      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        expenses={expenses}
      />
    </>
  );
};
