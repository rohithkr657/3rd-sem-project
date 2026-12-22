import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Send, CheckCircle2 } from 'lucide-react';
import { subscribeNewsletter } from '../../services/inquiryService';
import { isValidEmail } from '../../utils/validators';
import { getFriendlyError } from '../../utils/formatters';

export function Footer() {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    setStatus(null);
    if (!isValidEmail(email)) {
      setStatus({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    if (!consent) {
      setStatus({ type: 'error', text: 'Please confirm your consent to receive updates.' });
      return;
    }
    setLoading(true);
    try {
      await subscribeNewsletter(email);
      setEmail('');
      setConsent(false);
      setStatus({ type: 'success', text: 'Subscribed! Thank you for joining FIELDLOG updates.' });
    } catch (err) {
      const msg = getFriendlyError(err);
      setStatus({
        type: 'error',
        text: msg.includes('already exists') ? 'This email is already subscribed.' : msg,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="border-t border-[var(--fl-border)] glass-panel rounded-none mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="space-y-4">
          <Link to="/" className="flex items-center gap-2.5">
            <svg viewBox="0 0 28 28" className="w-6 h-6 text-white" fill="currentColor" aria-hidden="true">
              <path d="M14 2L26 24H20.2L14 12.2L7.8 24H2L14 2Z" />
              <path d="M14 16.5L17.4 24H10.6L14 16.5Z" fill="#2563EB" />
            </svg>
            <span className="font-display font-extrabold text-base tracking-[0.16em] uppercase text-white">
              FIELDLOG
            </span>
          </Link>
          <p className="text-sm text-white/60 leading-relaxed">
            Your Sport Talent Deserves an Opportunity. Showcase your sporting journey, connect with coaches and scouts, and turn your talent into real opportunities.
          </p>
          <p className="text-xs text-white/35">3rd Semester Academic Mini Project</p>
        </div>

        <div>
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2563EB] mb-4">Platform</h4>
          <ul className="space-y-2.5 text-sm text-white/65">
            <li><Link to="/discover" className="hover:text-white transition-colors">Discover Athletes</Link></li>
            <li><Link to="/sports" className="hover:text-white transition-colors">Explore Sports</Link></li>
            <li><Link to="/about" className="hover:text-white transition-colors">About FIELDLOG</Link></li>
            <li><Link to="/register" className="hover:text-white transition-colors">Athlete Registration</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2563EB] mb-4">Support &amp; Legal</h4>
          <ul className="space-y-2.5 text-sm text-white/65">
            <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
            <li><Link to="/login" className="hover:text-white transition-colors">Portal Login</Link></li>
            <li><Link to="/admin/login" className="hover:text-[#2563EB] transition-colors">Admin Sign In</Link></li>
            <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-white transition-colors">Terms &amp; Conditions</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2563EB] mb-4">Newsletter</h4>
          <p className="text-xs text-white/60 mb-3.5 leading-relaxed">
            Receive platform updates and grassroots discovery highlights.
          </p>
          <form onSubmit={handleSubscribe} className="space-y-2.5">
            <div className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Newsletter email"
                className="flex-1 min-w-0 bg-white/[0.06] border border-white/15 rounded-full px-4 py-2 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#2563EB]/80"
              />
              <button
                type="submit"
                disabled={loading}
                aria-label="Subscribe"
                className="w-9 h-9 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white flex items-center justify-center shrink-0 disabled:opacity-50 cursor-pointer transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
            <label className="flex items-start gap-2 text-[11px] text-white/50 cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 accent-[#2563EB]"
              />
              I consent to receive occasional FIELDLOG updates.
            </label>
            {status && (
              <p
                className={`text-xs flex items-center gap-1.5 ${
                  status.type === 'success' ? 'text-white' : 'text-[#F87171]'
                }`}
              >
                {status.type === 'success' && <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[#2563EB]" />}
                {status.text}
              </p>
            )}
          </form>
        </div>
      </div>

      <div className="border-t border-white/[0.06] py-5 text-center text-xs text-white/35">
        © {new Date().getFullYear()} FIELDLOG — Local Sports Talent Discovery Platform.
      </div>
    </footer>
  );
}
