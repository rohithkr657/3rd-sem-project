import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Spinner } from '../../components/ui/Spinner';
import { Badge } from '../../components/ui/Badge';

export function AcceptInvitePage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [validating, setValidating] = useState(true);
  const [invite, setInvite] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ fullName: '', email: '', password: '', city: '', state: '' });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!token) {
      setValidating(false);
      setError('No invitation token was found in this link.');
      return;
    }
    supabase.functions
      .invoke('invite-staff', { body: { action: 'validate', token } })
      .then(({ data, error: fnErr }) => {
        if (fnErr || data?.error) {
          setError(
            data?.error ||
              'Could not validate invitation automatically. Make sure the invite-staff Edge Function is deployed.'
          );
        } else {
          setInvite(data.invitation);
          setForm((prev) => ({
            ...prev,
            email: data.invitation.email || '',
            fullName: data.invitation.full_name || '',
          }));
        }
      })
      .catch(() => {
        setError('Unable to reach the invitation verification service.');
      })
      .finally(() => setValidating(false));
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { data, error: fnErr } = await supabase.functions.invoke('invite-staff', {
        body: {
          action: 'accept',
          token,
          email: form.email,
          password: form.password,
          full_name: form.fullName,
          city: form.city,
          state: form.state,
        },
      });
      if (fnErr || data?.error) {
        setError(data?.error || fnErr?.message || 'Failed to accept invitation.');
      } else {
        setDone(true);
      }
    } catch (err) {
      setError(err.message || 'Unexpected error.');
    } finally {
      setSubmitting(false);
    }
  };

  if (validating) return <Spinner fullPage label="Validating your invitation..." />;

  return (
    <div className="max-w-lg mx-auto px-4 py-14">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-xs text-violet-300 mb-3">
          <ShieldCheck className="w-3.5 h-3.5" /> Staff Invitation Acceptance
        </div>
        <h1 className="text-3xl font-bold text-[#F8FAFC]">Join FIELDLOG as Staff</h1>
      </div>

      <Card>
        {done ? (
          <div className="text-center py-6 space-y-4">
            <CheckCircle2 className="w-12 h-12 text-[#2563EB] mx-auto" />
            <h2 className="text-xl font-semibold text-white">Account Activated</h2>
            <p className="text-sm text-[#A5B8C8]">
              Your invited <strong>{invite?.role}</strong> account is ready. You can now log in.
            </p>
            <Link to="/login">
              <Button size="lg" className="w-full">
                Proceed to Login
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <Alert type="error">{error}</Alert>}
            {invite && (
              <Alert type="info" title="Valid invitation">
                Invited as <Badge tone="cyan">{invite.role}</Badge>
                {invite.organization_name ? ` for ${invite.organization_name}` : ''}.
              </Alert>
            )}
            <Input
              label="Full Name"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
            <Input
              label="Invited Email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              label="Create Password"
              type="password"
              required
              placeholder="Min. 8 characters"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="City"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
              <Input
                label="State"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
              />
            </div>
            <Button type="submit" loading={submitting} disabled={!invite} size="lg" className="w-full">
              Activate Account
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
