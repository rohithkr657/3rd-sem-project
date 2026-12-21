import React from 'react';
import { AuthProvider } from '../hooks/useAuth';
import { ToastProvider } from '../components/ui/ToastContainer';

export function AppProviders({ children }) {
  return (
    <AuthProvider>
      <ToastProvider>{children}</ToastProvider>
    </AuthProvider>
  );
}
