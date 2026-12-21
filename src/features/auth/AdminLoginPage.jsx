import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { ShieldCheck, Lock, ArrowLeft, RefreshCw } from 'lucide-react';
import { signInWithEmail, signOut } from '../../services/authService';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Card } from '../../components/ui/Card';
import { getFriendlyError } from '../../utils/formatters';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, profile, loading: authLoading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [setupAvailable, setSetupAvailable] = useState(false);

  // Resend verification email state (when email is not yet confirmed)
  const [unverifiedEmail, setUnverifiedEmail] = useState('');
  const [resending, setResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Parse email verification redirect query/hash flags
  useEffect(() => {
    const hash = window.location.hash || '';
    const hashParams = new URLSearchParams(hash.replace(/^#/, ''));
    const errorCode = hashParams.get('error_code') || searchParams.get('error_code');
    const errorDesc = hashParams.get('error_description') || searchParams.get('error_description');

    if (errorCode === 'otp_expired' || (errorDesc && errorDesc.toLowerCase().includes('expired'))) {
      setError('Your verification link has expired. Enter your registered admin email below to request a new verification link.');
    } else if (errorDesc) {
      setError(decodeURIComponent(errorDesc.replace(/\+/g, ' ')));
    } else if (searchParams.get('verified') === 'true') {
      setInfo('Verification successful! Your email is confirmed. You may now sign in to the Admin Dashboard.');
    }
  }, [searchParams]);

  // Check if one-time initial setup is still unlocked (only shows setup link when 0 admins exist)
  useEffect(() => {
    supabase
      .rpc('is_admin_setup_available')
      .then(({ data }) => setSetupAvailable(data === true))
      .catch(() => setSetupAvailable(false));
  }, []);

  // Countdown for resend rate limit
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  // If already signed in as the verified authorized admin, go straight to dashboard
  useEffect(() => {
    if (!authLoading && user && profile?.role === 'admin') {
      supabase.rpc('is_authorized_admin').then(({ data }) => {
        if (data === true) navigate('/dashboard/admin', { replace: true });
      });
    }
  }, [authLoading, user, profile, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setUnverifiedEmail('');
    setLoading(true);

    const cleanEmail = email.trim().toLowerCase();
    try {
      await signInWithEmail({ email: cleanEmail, password });

      // Server-side verification: checks role='admin', matches owner email, AND email_confirmed_at IS NOT NULL
      const { data: status, error: statusErr } = await supabase.rpc('check_admin_login_status');

      if (statusErr || !status) {
        await signOut();
        setError('Could not verify administrator authorization.');
        return;
      }

      if (!status.is_admin_role || !status.matches_owner) {
        await signOut();
        setError(
          'Access denied. This sign-in portal is restricted exclusively to the authorized FIELDLOG administrator.'
        );
        return;
      }

      if (!status.email_verified) {
        await signOut();
        setUnverifiedEmail(cleanEmail);
        setError(
          'Email not yet verified. Please click the verification link sent to your inbox before accessing the Admin Dashboard.'
        );
        return;
      }

      if (!status.authorized) {
        await signOut();
        setError('Access denied.');
        return;
      }

      navigate('/dashboard/admin', { replace: true });
    } catch (err) {
      const msg = getFriendlyError(err, 'Invalid administrator credentials.');
      if (msg.toLowerCase().includes('verify your email') || err?.message?.toLowerCase().includes('email not confirmed')) {
        setUnverifiedEmail(cleanEmail);
        setError(
          'Email not yet verified. Please click the verification link sent to your email address before signing in.'
        );
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    const targetEmail = (unverifiedEmail || email).trim().toLowerCase();
    if (!targetEmail || resendCooldown > 0) return;
    setResending(true);
    setInfo('');
    setError('');
    try {
      const { error: resendErr } = await supabase.auth.resend({
        type: 'signup',
        email: targetEmail,
        options: {
          emailRedirectTo: `${window.location.origin}/admin/login?verified=true`,
        },
      });
      if (resendErr) throw resendErr;
      setInfo(`Verification email resent to ${targetEmail}. Please check your inbox and spam folder.`);
      setResendCooldown(60);
    } catch (err) {
      setError(getFriendlyError(err));
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 field-grid-bg">
      <div className="w-full max-w-md space-y-6 animate-fade-up">
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-[#E86A2C]/15 border border-[#E86A2C]/40 flex items-center justify-center mx-auto shadow-[0_0_32px_rgba(232,106,44,0.18)]">
            <ShieldCheck className="w-7 h-7 text-[#E86A2C]" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E86A2C]">
              Restricted Access
            </p>
            <h1 className="text-3xl font-extrabold text-white mt-1">Admin Sign In</h1>
            <p className="text-sm text-[#A5B8C8] mt-1.5">
              Authorized, email-verified owner access only.
            </p>
          </div>
        </div>

        <Card className="p-6 sm:p-7">
          <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
            {info && <Alert type="success">{info}</Alert>}
            {error && <Alert type="error">{error}</Alert>}

            <Input
              label="Administrator Email"
              type="email"
              name="admin-email"
              required
              autoComplete="username"
              placeholder="owner@fieldlog.app"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Input
              label="Password"
              type="password"
              name="admin-password"
              required
              autoComplete="current-password"
              placeholder="Enter administrator password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Button type="submit" loading={loading} size="lg" className="w-full mt-2" icon={Lock}>
              Sign In to Admin Console
            </Button>

            {(unverifiedEmail || error.toLowerCase().includes('expired')) && (
              <Button
                type="button"
                variant="secondary"
                className="w-full"
                icon={RefreshCw}
                loading={resending}
                disabled={resendCooldown > 0}
                onClick={handleResendVerification}
              >
                {resendCooldown > 0
                  ? `Resend verification email (${resendCooldown}s)`
                  : 'Resend verification email'}
              </Button>
            )}
          </form>

          <div className="mt-5 pt-4 border-t border-white/10 text-center space-y-2">
            {setupAvailable ? (
              <p className="text-xs text-[#A5B8C8]">
                First-time setup not completed yet?{' '}
                <Link to="/admin/setup" className="text-[#E86A2C] font-semibold hover:underline">
                  Complete one-time owner setup
                </Link>
              </p>
            ) : (
              <p className="text-[11px] text-[#7D96AA] leading-relaxed">
                Admin registration is permanently locked. Only the verified owner account can sign in.
              </p>
            )}
          </div>
        </Card>

        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-[#A5B8C8] hover:text-[#E86A2C] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Return to FIELDLOG Home
          </Link>
        </div>
      </div>
    </div>
  );
}
