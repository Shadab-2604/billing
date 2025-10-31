'use client';

import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { DashboardPage } from '../dashboard/DashboardPage';
import { ManageBillsPage } from '../bills/ManageBillsPage';
import { AddBillPage } from '../bills/AddBillPage';
import { ActivityLogsPage } from '../ActivityLogsPage';

export const MainLayout = () => {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'bills':
        return <ManageBillsPage />;
      case 'add-bill':
        return <AddBillPage />;
      case 'activity-logs':
        return <ActivityLogsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <Sidebar currentPage={currentPage} onPageChange={setCurrentPage} />
      
      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
        {/* Content area */}
        <main className="flex-1 overflow-auto p-4 lg:p-8">
          {renderPage()}
        </main>
      </div>
    </div>
  );
};