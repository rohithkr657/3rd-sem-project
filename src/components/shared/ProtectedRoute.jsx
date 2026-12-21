import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import { Spinner } from '../ui/Spinner';

export function getDashboardRoute(role) {
  switch (role) {
    case 'athlete':
      return '/dashboard/athlete';
    case 'coach':
      return '/dashboard/coach';
    case 'scout':
      return '/dashboard/scout';
    case 'admin':
      return '/dashboard/admin';
    default:
      return '/';
  }
}

export function ProtectedRoute({ children, allowedRoles, isAdminRoute = false }) {
  const { user, profile, loading } = useAuth();
  const location = useLocation();
  const [adminCheck, setAdminCheck] = useState(isAdminRoute ? 'checking' : 'ok');

  useEffect(() => {
    if (!isAdminRoute || loading || !user) return;
    let active = true;
    setAdminCheck('checking');
    supabase
      .rpc('is_authorized_admin')
      .then(({ data, error }) => {
        if (!active) return;
        setAdminCheck(!error && data === true ? 'ok' : 'denied');
      })
      .catch(() => {
        if (active) setAdminCheck('denied');
      });
    return () => {
      active = false;
    };
  }, [isAdminRoute, loading, user]);

  if (loading || (isAdminRoute && user && adminCheck === 'checking')) {
    return <Spinner fullPage label="Verifying authorization..." />;
  }

  if (!user) {
    return (
      <Navigate
        to={isAdminRoute ? '/admin/login' : '/login'}
        state={{ from: location }}
        replace
      />
    );
  }

  // Strictly block any non-admin from accessing Admin Dashboard (redirect to their own dashboard)
  if (isAdminRoute && (adminCheck !== 'ok' || profile?.role !== 'admin')) {
    const fallback = profile?.role && profile.role !== 'admin' ? getDashboardRoute(profile.role) : '/';
    return <Navigate to={fallback} replace />;
  }

  if (allowedRoles && profile && !allowedRoles.includes(profile.role)) {
    return <Navigate to={getDashboardRoute(profile.role)} replace />;
  }

  return children;
}
