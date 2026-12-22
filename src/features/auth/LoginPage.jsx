import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, KeyRound } from 'lucide-react';
import { signInWithEmail, resetPassword, getCurrentProfile } from '../../services/authService';
import { getDashboardRoute } from '../../components/shared/ProtectedRoute';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Card } from '../../components/ui/Card';
import { getFriendlyError } from '../../utils/formatters';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState('login'); // 'login' | 'reset'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      if (mode === 'reset') {
        await resetPassword(email);
        setMessage('If an account exists for that email, a password reset link has been sent.');
      } else {
        const res = await signInWithEmail({ email, password });
        const profile = await getCurrentProfile(res.user.id);
        const target = location.state?.from?.pathname || getDashboardRoute(profile?.role);
        navigate(target, { replace: true });
      }
    } catch (err) {
      setError(getFriendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 sm:py-20">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-[#F8FAFC]">
          {mode === 'login' ? 'Sign in to FIELDLOG' : 'Reset your password'}
        </h1>
        <p className="text-sm text-[#A5B8C8] mt-2">
          {mode === 'login'
            ? 'Access your Athlete, Coach, Scout, or Admin workspace.'
            : 'Enter your registered email and we will send a reset link.'}
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <Alert type="error">{error}</Alert>}
          {message && <Alert type="success">{message}</Alert>}

          <Input
            label="Email Address"
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="athlete@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          {mode === 'login' && (
            <Input
              label="Password"
              type="password"
              name="password"
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          )}

          <Button
            type="submit"
            loading={loading}
            className="w-full"
            size="lg"
            icon={mode === 'login' ? LogIn : KeyRound}
          >
            {mode === 'login' ? 'Sign In' : 'Send Reset Link'}
          </Button>
        </form>

        <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-[#A5B8C8]">
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'reset' : 'login');
              setError('');
              setMessage('');
            }}
            className="text-[#2563EB] hover:underline cursor-pointer"
          >
            {mode === 'login' ? 'Forgot password?' : 'Back to sign in'}
          </button>
          <Link to="/register" className="hover:text-white">
            New athlete? <span className="text-[#2563EB] font-medium">Register</span>
          </Link>
        </div>
      </Card>

      <p className="text-center text-xs text-slate-500 mt-5">
        Coaches and Scouts join through admin-issued invitations only.
      </p>
    </div>
  );
}
