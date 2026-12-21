import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, MailCheck, RefreshCw, Lock, ArrowLeft } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Card } from '../../components/ui/Card';
import { Spinner } from '../../components/ui/Spinner';
import { isValidEmail } from '../../utils/validators';
import { getFriendlyError } from '../../utils/formatters';

export function AdminSetupPage() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [available, setAvailable] = useState(false);

  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [verificationSentTo, setVerificationSentTo] = useState('');

  // Resend cooldown (rate limit: 60 seconds)
  const [resending, setResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resendMessage, setResendMessage] = useState('');

  useEffect(() => {
    supabase
      .rpc('is_admin_setup_available')
      .then(({ data, error: rpcErr }) => {
        if (rpcErr || data !== true) {
          setAvailable(false);
        } else {
          setAvailable(true);
        }
      })
      .catch(() => setAvailable(false))
      .finally(() => setChecking(false));
  }, []);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.fullName.trim().length < 2) return setError('Please enter your full name.');
    if (!isValidEmail(form.email)) return setError('Please enter a valid email address.');
    if (form.password.length < 8) return setError('Password must be at least 8 characters.');
    if (form.password !== form.confirmPassword) return setError('Passwords do not match.');

    const cleanEmail = form.email.trim().toLowerCase();
    setLoading(true);
    try {
      // Double-check availability immediately before creating auth user
      const { data: stillOpen } = await supabase.rpc('is_admin_setup_available');
      if (!stillOpen) {
        setAvailable(false);
        return;
      }

      const redirectUrl = `${window.location.origin}/admin/login?verified=true`;
      const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
        email: cleanEmail,
        password: form.password,
        options: {
          emailRedirectTo: redirectUrl,
          data: { full_name: form.fullName.trim() },
        },
      });
      if (signUpErr) throw signUpErr;
      if (!signUpData?.user?.id) {
        throw new Error('Account creation did not return a user ID. Please check Supabase Auth settings.');
      }

      // Permanently lock the single admin slot to this exact user/email (still blocked until verified!)
      const { error: lockErr } = await supabase.rpc('lock_initial_admin_registration', {
        p_user_id: signUpData.user.id,
        p_email: cleanEmail,
      });
      if (lockErr) throw lockErr;

      // If Supabase returned an active session (e.g., if confirmations were ever off), sign out so they must verify & sign in
      if (signUpData.session) {
        await supabase.auth.signOut();
      }

      setVerificationSentTo(cleanEmail);
      setResendCooldown(60);
    } catch (err) {
      setError(getFriendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!verificationSentTo || resendCooldown > 0) return;
    setResending(true);
    setResendMessage('');
    setError('');
    try {
      const { error: resendErr } = await supabase.auth.resend({
        type: 'signup',
        email: verificationSentTo,
        options: {
          emailRedirectTo: `${window.location.origin}/admin/login?verified=true`,
        },
      });
      if (resendErr) throw resendErr;
      setResendMessage('Verification email resent! Please check your inbox and spam folder.');
      setResendCooldown(60);
    } catch (err) {
      setError(getFriendlyError(err));
    } finally {
      setResending(false);
    }
  };

  if (checking) return <Spinner fullPage label="Checking setup status..." />;

  // Permanently locked once the first admin account is created
  if (!available && !verificationSentTo) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 field-grid-bg">
        <Card className="w-full max-w-md text-center space-y-5 p-8">
          <div className="w-14 h-14 rounded-2xl bg-amber-400/15 border border-amber-400/35 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7 text-amber-300" />
          </div>
          <h1 className="text-2xl font-extrabold text-white">Admin Registration Locked</h1>
          <p className="text-sm text-[#A5B8C8] leading-relaxed">
            The sole owner administrator account has already been registered. Further admin
            registration is permanently disabled.
          </p>
          <Button className="w-full" onClick={() => navigate('/admin/login', { replace: true })}>
            Go to Admin Sign In
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 field-grid-bg">
      <div className="w-full max-w-md space-y-6 animate-fade-up">
        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-[#E86A2C]/15 border border-[#E86A2C]/40 flex items-center justify-center mx-auto">
            {verificationSentTo ? (
              <MailCheck className="w-7 h-7 text-[#E86A2C]" />
            ) : (
              <ShieldCheck className="w-7 h-7 text-[#E86A2C]" />
            )}
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E86A2C]">
              One-Time Owner Provisioning
            </p>
            <h1 className="text-3xl font-extrabold text-white mt-1">
              {verificationSentTo ? 'Verify Your Email' : 'Initial Admin Setup'}
            </h1>
            <p className="text-sm text-[#A5B8C8] mt-1.5">
              {verificationSentTo
                ? 'A mandatory verification link has been sent. You must verify before signing in.'
                : 'Register the sole FIELDLOG owner account. This page locks permanently afterward.'}
            </p>
          </div>
        </div>

        <Card className="p-6 sm:p-7">
          {verificationSentTo ? (
            <div className="space-y-4">
              {error && <Alert type="error">{error}</Alert>}
              {resendMessage && <Alert type="success">{resendMessage}</Alert>}
              <Alert type="success" title="Verification email sent">
                We sent a confirmation link to <strong>{verificationSentTo}</strong>. Click the link
                in your email to verify your address, then sign in at the Admin Sign In page.
              </Alert>
              <Button
                variant="secondary"
                className="w-full"
                icon={RefreshCw}
                loading={resending}
                disabled={resendCooldown > 0}
                onClick={handleResend}
              >
                {resendCooldown > 0
                  ? `Resend verification email (${resendCooldown}s)`
                  : 'Resend verification email'}
              </Button>
              <Link to="/admin/login" className="block">
                <Button className="w-full">Proceed to Admin Sign In</Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && <Alert type="error">{error}</Alert>}
              <Input
                label="Full Name"
                required
                placeholder="Owner Name"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
              <Input
                label="Authorized Admin Email"
                type="email"
                required
                placeholder="owner@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              <Input
                label="Password"
                type="password"
                required
                placeholder="Min. 8 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              <Input
                label="Confirm Password"
                type="password"
                required
                placeholder="Re-enter password"
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              />
              <Button type="submit" loading={loading} size="lg" className="w-full" icon={ShieldCheck}>
                Register Owner &amp; Send Verification
              </Button>
            </form>
          )}
        </Card>

        <div className="text-center">
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-1.5 text-xs text-[#A5B8C8] hover:text-[#E86A2C] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
