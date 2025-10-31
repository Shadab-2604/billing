'use client';

import React, { useState } from 'react';
import { useActivityLogs } from '../hooks/useApi';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { Card } from './ui/Card';
import { Loading } from './ui/Loading';
import { formatDateTime, debounce } from '../utils';
import { Search, RefreshCw, Activity, User, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

export const ActivityLogsPage = () => {
  const [filters, setFilters] = useState({
    action: '',
    user: '',
    startDate: '',
    endDate: '',
  });
  const [currentPage, setCurrentPage] = useState(1);

  const { logs, loading, error, pagination, refetch } = useActivityLogs({
    page: currentPage,
    limit: 20,
    action: filters.action,
    user: filters.user,
    startDate: filters.startDate,
    endDate: filters.endDate,
  });

  // Debounced user search
  const debouncedUserSearch = debounce((value: string) => {
    setFilters(prev => ({ ...prev, user: value }));
    setCurrentPage(1);
  }, 500);

  const handleUserSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    debouncedUserSearch(e.target.value);
  };

  const handleFilterChange = (name: string, value: string) => {
    setFilters(prev => ({ ...prev, [name]: value }));
    setCurrentPage(1);
  };

  const actionOptions = [
    { value: '', label: 'All Actions' },
    { value: 'auth:', label: 'Authentication' },
    { value: 'bill:', label: 'Bill Operations' },
    { value: 'user:', label: 'User Operations' },
  ];

  const getActionIcon = (action: string) => {
    if (action.startsWith('auth:')) {
      return <User size={16} className="text-blue-500" />;
    } else if (action.startsWith('bill:')) {
      return <Activity size={16} className="text-green-500" />;
    } else {
      return <Activity size={16} className="text-gray-500" />;
    }
  };

  const getActionColor = (action: string) => {
    if (action.includes('login')) {
      return 'text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/20';
    } else if (action.includes('logout')) {
      return 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/20';
    } else if (action.includes('create')) {
      return 'text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-900/20';
    } else if (action.includes('update')) {
      return 'text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/20';
    } else if (action.includes('delete')) {
      return 'text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/20';
    } else {
      return 'text-gray-600 bg-gray-100 dark:text-gray-400 dark:bg-gray-900/20';
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Activity Logs
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Monitor all system activities and user actions
          </p>
        </div>
        <Button
          onClick={refetch}
          variant="outline"
          icon={<RefreshCw size={16} />}
        >
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Action Filter */}
          <Select
            label="Action Type"
            placeholder="Filter by action"
            options={actionOptions}
            value={filters.action}
            onChange={(e) => handleFilterChange('action', e.target.value)}
          />

          {/* User Search */}
          <Input
            label="User"
            placeholder="Search by user email..."
            icon={<Search size={20} />}
            onChange={handleUserSearchChange}
          />

          {/* Start Date */}
          <Input
            label="Start Date"
            type="date"
            value={filters.startDate}
            onChange={(e) => handleFilterChange('startDate', e.target.value)}
            icon={<Calendar size={20} />}
          />

          {/* End Date */}
          <Input
            label="End Date"
            type="date"
            value={filters.endDate}
            onChange={(e) => handleFilterChange('endDate', e.target.value)}
            icon={<Calendar size={20} />}
          />
        </div>
      </Card>

      {/* Activity Logs */}
      <Card>
        {loading ? (
          <Loading text="Loading activity logs..." />
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-red-600 dark:text-red-400">{error}</p>
            <Button onClick={refetch} className="mt-4">
              Retry
            </Button>
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 dark:text-gray-400">No activity logs found</p>
          </div>
        ) : (
          <>
            {/* Mobile Cards View */}
            <div className="block md:hidden space-y-4">
              {logs.map((log) => (
                <div
                  key={log._id}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 space-y-3"
                >
                  <div className="flex items-start gap-3">
                    {getActionIcon(log.action)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getActionColor(log.action)}`}>
                          {log.action}
                        </span>
                      </div>
                      <p className="text-sm text-gray-900 dark:text-white font-medium">
                        {log.user}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {formatDateTime(log.timestamp)}
                      </p>
                    </div>
                  </div>
                  {log.details && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 p-2 rounded">
                      {log.details}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">
                      Action
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">
                      User
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">
                      Details
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">
                      Entity
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">
                      Timestamp
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr
                      key={log._id}
                      className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          {getActionIcon(log.action)}
                          <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getActionColor(log.action)}`}>
                            {log.action}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-900 dark:text-white font-medium">
                        {log.user}
                      </td>
                      <td className="py-3 px-4 text-gray-700 dark:text-gray-300">
                        {log.details || '-'}
                      </td>
                      <td className="py-3 px-4 text-gray-700 dark:text-gray-300">
                        {log.entityType ? (
                          <div>
                            <p className="font-medium">{log.entityType}</p>
                            {log.entityId && (
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                ID: {log.entityId.slice(-8)}
                              </p>
                            )}
                          </div>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className="py-3 px-4 text-gray-700 dark:text-gray-300">
                        {formatDateTime(log.timestamp)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex items-center justify-between pt-6 border-t border-gray-200 dark:border-gray-700">
                <div className="text-sm text-gray-700 dark:text-gray-300">
                  Showing {((currentPage - 1) * pagination.limit) + 1} to{' '}
                  {Math.min(currentPage * pagination.limit, pagination.total)} of{' '}
                  {pagination.total} results
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    icon={<ChevronLeft size={16} />}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(prev => Math.min(pagination.pages, prev + 1))}
                    disabled={currentPage === pagination.pages}
                    icon={<ChevronRight size={16} />}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
};