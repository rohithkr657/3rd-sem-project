import React from 'react';
import { AuthProvider } from '../hooks/useAuth';

export function AppProviders({ children }) {
  return <AuthProvider>{children}</AuthProvider>;
}
