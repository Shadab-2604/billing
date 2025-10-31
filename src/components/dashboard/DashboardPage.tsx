'use client';

import React from 'react';
import { useDashboard } from '../../hooks/useApi';
import { Loading } from '../ui/Loading';
import { StatsCard } from '../ui/StatsCard';
import { Card } from '../ui/Card';
import { formatCurrency, formatDate } from '../../utils';
import {
  FileText,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
} from 'lucide-react';

export const DashboardPage = () => {
  const { stats, loading, error } = useDashboard();

  if (loading) {
    return <Loading text="Loading dashboard..." />;
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600 dark:text-red-400">{error}</p>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600 dark:text-gray-400">No data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Overview of your billing operations
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatsCard
          title="Total Bills"
          value={stats.totalBills}
          icon={<FileText size={24} />}
          color="blue"
        />
        <StatsCard
          title="Total Amount"
          value={formatCurrency(stats.totalAmount)}
          icon={<DollarSign size={24} />}
          color="green"
        />
        <StatsCard
          title="Total Advance"
          value={formatCurrency(stats.totalAdvance)}
          icon={<TrendingUp size={24} />}
          color="purple"
        />
        <StatsCard
          title="Rest Amount"
          value={formatCurrency(stats.totalRestAmount)}
          icon={<TrendingDown size={24} />}
          color="yellow"
        />
        <StatsCard
          title="Pending Bills"
          value={stats.pendingBills}
          icon={<Clock size={24} />}
          color="yellow"
        />
        <StatsCard
          title="Paid Bills"
          value={stats.paidBills}
          icon={<CheckCircle size={24} />}
          color="green"
        />
      </div>

      {/* Recent Bills */}
      <Card>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Recent Bills
          </h2>
        </div>

        {stats.recentBills.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">
            No recent bills found
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">
                    Bill No.
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">
                    Customer
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">
                    Amount
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">
                    Status
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody>
                {stats.recentBills.map((bill) => (
                  <tr
                    key={bill._id}
                    className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  >
                    <td className="py-3 px-4 font-medium text-gray-900 dark:text-white">
                      {bill.billNo}
                    </td>
                    <td className="py-3 px-4 text-gray-700 dark:text-gray-300">
                      {bill.customerName}
                    </td>
                    <td className="py-3 px-4 text-gray-700 dark:text-gray-300">
                      {formatCurrency(bill.amount)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                          bill.status === 'Paid'
                            ? 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/20'
                            : bill.status === 'Pending'
                            ? 'text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/20'
                            : bill.status === 'In Progress'
                            ? 'text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900/20'
                            : 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/20'
                        }`}
                      >
                        {bill.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-700 dark:text-gray-300">
                      {formatDate(bill.billingDate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};