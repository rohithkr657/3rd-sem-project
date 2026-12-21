import React from 'react';
import { createBrowserRouter, Link } from 'react-router-dom';
import { PublicLayout } from '../components/layout/PublicLayout';
import { ProtectedRoute } from '../components/shared/ProtectedRoute';
import { HomePage } from '../features/discovery/HomePage';
import { AboutPage } from '../features/discovery/AboutPage';
import { ExploreSportsPage } from '../features/sports/ExploreSportsPage';
import { OpportunitiesPage } from '../features/opportunities/OpportunitiesPage';
import { MessagesPage } from '../features/messages/MessagesPage';
import { DiscoverAthletesPage } from '../features/discovery/DiscoverAthletesPage';
import { PublicAthleteProfilePage } from '../features/athletes/PublicAthleteProfilePage';
import { ContactPage } from '../features/inquiries/ContactPage';
import { PrivacyPolicyPage, TermsPage } from '../features/discovery/LegalPages';
import { LoginPage } from '../features/auth/LoginPage';
import { AdminLoginPage } from '../features/auth/AdminLoginPage';
import { AdminSetupPage } from '../features/auth/AdminSetupPage';
import { RegisterPage } from '../features/auth/RegisterPage';
import { AcceptInvitePage } from '../features/auth/AcceptInvitePage';
import { AthleteDashboard } from '../features/athletes/AthleteDashboard';
import { StaffDashboard } from '../features/coaches/StaffDashboard';
import { AdminDashboard } from '../features/admin/AdminDashboard';
import { Button } from '../components/ui/Button';

function NotFoundPage() {
  return (
    <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-4">
      <p className="text-6xl font-bold text-[#38BDF8] font-display">404</p>
      <h1 className="text-2xl font-bold text-white">Page not found</h1>
      <p className="text-sm text-[#94A3B8]">
        The page you are looking for doesn&apos;t exist or has been moved.
      </p>
      <Link to="/">
        <Button>Back to Home</Button>
      </Link>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/about', element: <AboutPage /> },
      { path: '/sports', element: <ExploreSportsPage /> },
      { path: '/opportunities', element: <OpportunitiesPage /> },
      {
        path: '/messages',
        element: (
          <ProtectedRoute>
            <MessagesPage />
          </ProtectedRoute>
        ),
      },
      { path: '/discover', element: <DiscoverAthletesPage /> },
      { path: '/athletes/:athleteId', element: <PublicAthleteProfilePage /> },
      { path: '/contact', element: <ContactPage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/accept-invite', element: <AcceptInvitePage /> },
      { path: '/privacy', element: <PrivacyPolicyPage /> },
      { path: '/terms', element: <TermsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    path: '/dashboard/athlete',
    element: (
      <ProtectedRoute allowedRoles={['athlete']}>
        <AthleteDashboard />
      </ProtectedRoute>
    ),
  },
  {
    path: '/dashboard/coach',
    element: (
      <ProtectedRoute allowedRoles={['coach']}>
        <StaffDashboard roleLabel="Coach" />
      </ProtectedRoute>
    ),
  },
  {
    path: '/dashboard/scout',
    element: (
      <ProtectedRoute allowedRoles={['scout']}>
        <StaffDashboard roleLabel="Scout" />
      </ProtectedRoute>
    ),
  },
  {
    path: '/admin/login',
    element: <AdminLoginPage />,
  },
  {
    path: '/admin/setup',
    element: <AdminSetupPage />,
  },
  {
    path: '/dashboard/admin',
    element: (
      <ProtectedRoute allowedRoles={['admin']} isAdminRoute>
        <AdminDashboard />
      </ProtectedRoute>
    ),
  },
]);
