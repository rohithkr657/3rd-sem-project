import React, { useState } from 'react';
import { Send, Mail, ShieldCheck, MessageSquare } from 'lucide-react';
import { submitInquiry } from '../../services/inquiryService';
import { INQUIRY_CATEGORIES } from '../../utils/constants';
import { isValidEmail } from '../../utils/validators';
import { getFriendlyError } from '../../utils/formatters';
import { Card } from '../../components/ui/Card';
import { Input, Textarea, Select } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Alert } from '../../components/ui/Alert';

export function ContactPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    subject: '',
    inquiryType: 'contact',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(null);

    if (form.fullName.trim().length < 2) return setError('Please enter your full name.');
    if (!isValidEmail(form.email)) return setError('Please enter a valid email address.');
    if (form.subject.trim().length < 3) return setError('Please enter a subject.');
    if (form.message.trim().length < 10) return setError('Message must be at least 10 characters.');

    setLoading(true);
    try {
      const saved = await submitInquiry(form);
      setSuccess(saved);
      setForm({ fullName: '', email: '', phone: '', subject: '', inquiryType: 'contact', message: '' });
    } catch (err) {
      setError(getFriendlyError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#E86A2C] mb-2">
          Contact &amp; Inquiries
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#F8FAFC]">Get in Touch with FIELDLOG</h1>
        <p className="text-sm sm:text-base text-[#A5B8C8] mt-2">
          Have a question about athlete verification, platform support, or requesting an
          invite-only Coach / Scout account? Send us an inquiry below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          <Card>
            <Mail className="w-5 h-5 text-[#E86A2C] mb-2.5" />
            <h3 className="font-semibold text-white">Direct Storage</h3>
            <p className="text-xs text-[#A5B8C8] mt-1 leading-relaxed">
              Every valid submission is securely recorded in the FIELDLOG database and reviewed by
              platform administrators.
            </p>
          </Card>
          <Card>
            <ShieldCheck className="w-5 h-5 text-[#E86A2C] mb-2.5" />
            <h3 className="font-semibold text-white">Coach / Scout Access</h3>
            <p className="text-xs text-[#A5B8C8] mt-1 leading-relaxed">
              Choose <strong>Coach / Scout Access</strong> as your inquiry category and include your
              club, academy, or organization name.
            </p>
          </Card>
          <Card>
            <MessageSquare className="w-5 h-5 text-[#E86A2C] mb-2.5" />
            <h3 className="font-semibold text-white">Verification Support</h3>
            <p className="text-xs text-[#A5B8C8] mt-1 leading-relaxed">
              Athletes seeking help with verification requirements or profile privacy can reach out
              anytime.
            </p>
          </Card>
        </div>

        <Card className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <Alert type="error">{error}</Alert>}
            {success && (
              <Alert type="success" title="Inquiry submitted successfully">
                Your inquiry has been saved (Reference ID: <code className="text-xs">{success.id}</code>).
                Our team will review it shortly.
              </Alert>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                required
                placeholder="Your full name"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
              <Input
                label="Email Address"
                type="email"
                required
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Phone (Optional)"
                type="tel"
                placeholder="+91 ..."
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
              <Select
                label="Inquiry Category"
                value={form.inquiryType}
                onChange={(e) => setForm({ ...form, inquiryType: e.target.value })}
              >
                {INQUIRY_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </div>

            <Input
              label="Subject"
              required
              placeholder="Brief subject line"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
            />

            <Textarea
              label="Message"
              required
              rows={5}
              placeholder="Tell us how we can help..."
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
            />

            <Button type="submit" loading={loading} size="lg" className="w-full sm:w-auto" icon={Send}>
              Submit Inquiry
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
