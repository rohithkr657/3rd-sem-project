import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, ShieldCheck } from 'lucide-react';
import { signUpAthlete } from '../../services/authService';
import { INDIAN_STATES } from '../../utils/constants';
import { isValidEmail } from '../../utils/validators';
import { getFriendlyError } from '../../utils/formatters';
import { Input, Select } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';
import { Card } from '../../components/ui/Card';

export function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    city: '',
    district: '',
    state: '',
    consent: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const update = (field) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: val }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (form.fullName.trim().length < 2) {
      return setError('Please enter your full name.');
    }
    if (!isValidEmail(form.email)) {
      return setError('Please enter a valid email address.');
    }
    if (form.password.length < 8) {
      return setError('Password must be at least 8 characters long.');
    }
    if (form.password !== form.confirmPassword) {
      return setError('Passwords do not match.');
    }
    if (!form.city.trim() || !form.state) {
      return setError('Please provide your city and state.');
    }
    if (!form.consent) {
      return setError('You must agree to the Terms & Conditions and Privacy Policy.');
    }

    setLoading(true);
    try {
      const data = await signUpAthlete(form);
      if (data?.session) {
        navigate('/dashboard/athlete', { replace: true });
      } else {
        setSuccess(
          'Your athlete account has been created! Please check your email inbox to confirm your address before logging in.'
        );
      }
    } catch (err) {
      setError(getFriendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-12 sm:py-16">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2563EB]/10 border border-[#2563EB]/30 text-xs font-medium text-[#2563EB] mb-3">
          <ShieldCheck className="w-3.5 h-3.5" /> Public Registration — Athletes Only
        </div>
        <h1 className="text-3xl font-bold text-[#F8FAFC]">Create Your Athlete Profile</h1>
        <p className="text-sm text-[#A5B8C8] mt-2">
          Showcase your sports, achievements, and highlights to verified coaches and scouts.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <Alert type="error">{error}</Alert>}
          {success && <Alert type="success" title="Registration received">{success}</Alert>}

          <Input
            label="Full Name"
            name="fullName"
            required
            placeholder="e.g., Arjun Deshmukh"
            value={form.fullName}
            onChange={update('fullName')}
          />

          <Input
            label="Email Address"
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={update('email')}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Password"
              type="password"
              name="password"
              required
              autoComplete="new-password"
              placeholder="Min. 8 characters"
              value={form.password}
              onChange={update('password')}
            />
            <Input
              label="Confirm Password"
              type="password"
              name="confirmPassword"
              required
              autoComplete="new-password"
              placeholder="Re-enter password"
              value={form.confirmPassword}
              onChange={update('confirmPassword')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="City / Town"
              name="city"
              required
              placeholder="e.g., Pune"
              value={form.city}
              onChange={update('city')}
            />
            <Input
              label="District"
              name="district"
              placeholder="Optional"
              value={form.district}
              onChange={update('district')}
            />
            <Select label="State" name="state" required value={form.state} onChange={update('state')}>
              <option value="">Select state</option>
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[#A5B8C8] pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={form.consent}
              onChange={update('consent')}
              className="mt-0.5 rounded border-slate-600 bg-slate-900 accent-[#2563EB]"
            />
            <span>
              I agree to FIELDLOG&apos;s{' '}
              <Link to="/terms" className="text-[#2563EB] hover:underline">
                Terms &amp; Conditions
              </Link>{' '}
              and{' '}
              <Link to="/privacy" className="text-[#2563EB] hover:underline">
                Privacy Policy
              </Link>
              . If I am under 18, I confirm I have parent/guardian permission to create a profile.
            </span>
          </label>

          <Button type="submit" loading={loading} size="lg" className="w-full" icon={UserPlus}>
            Register as Athlete
          </Button>
        </form>

        <div className="mt-5 pt-4 border-t border-white/10 text-center text-xs text-[#A5B8C8]">
          Already have an account?{' '}
          <Link to="/login" className="text-[#2563EB] font-medium hover:underline">
            Sign in
          </Link>
        </div>
      </Card>
    </div>
  );
}
