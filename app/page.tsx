'use client';

import React, { useEffect } from 'react';
import { AuthProvider, useAuth } from '../src/contexts/AuthContext';
import { ThemeProvider } from '../src/contexts/ThemeContext';
import { LoginPage } from '../src/components/LoginPage';
import { MainLayout } from '../src/components/layout/MainLayout';
import { Loading } from '../src/components/ui/Loading';

const AppContent = () => {
  const { user, isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    // Initialize admin user on app start via API
    fetch('/api/init', { method: 'POST' })
      .catch(console.error);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Loading size="lg" text="Loading application..." />
      </div>
    );
  }

  return isAuthenticated ? <MainLayout /> : <LoginPage />;
};

export default function Home() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
          <AppContent />
        </div>
      </AuthProvider>
    </ThemeProvider>
  );
}
