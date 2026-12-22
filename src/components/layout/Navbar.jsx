import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, Search, LogOut, LayoutDashboard, ArrowUpRight, MessageSquare, Palette } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { signOut } from '../../services/authService';
import { getDashboardRoute } from '../shared/ProtectedRoute';
import { AppearanceSettings } from '../shared/AppearanceSettings';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/discover', label: 'Discover' },
  { to: '/opportunities', label: 'Opportunities' },
  { to: '/sports', label: 'Sports' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const themeRef = useRef(null);
  const isHome = location.pathname === '/';

  useEffect(() => {
    const onOutside = (e) => {
      if (themeRef.current && !themeRef.current.contains(e.target)) {
        setThemeOpen(false);
      }
    };
    if (themeOpen) document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [themeOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSignOut = async () => {
    await signOut();
    setOpen(false);
    navigate('/');
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled || !isHome
          ? 'glass-nav'
          : 'pt-4 sm:pt-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-10 h-16 flex items-center justify-between gap-4">
        {/* Clean Editorial FIELDLOG Wordmark */}
        <Link to="/" className="flex items-center gap-2 shrink-0 group">
          <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB] group-hover:scale-125 transition-transform" />
          <span className="font-display font-extrabold text-base sm:text-[17px] tracking-[0.14em] uppercase text-white">
            FIELDLOG
          </span>
        </Link>

        {/* Minimal Centered Navigation */}
        <nav className="hidden md:flex items-center gap-1 glass-pill rounded-full px-2 py-1" aria-label="Main Navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `px-4 py-1.5 rounded-full text-[13px] font-medium transition-all ${
                  isActive
                    ? 'bg-white text-[#08111E] font-semibold'
                    : 'text-white/80 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          {/* Visible Global Theme & Glass Effect Button */}
          <div className="relative" ref={themeRef}>
            <button
              type="button"
              onClick={() => setThemeOpen((v) => !v)}
              aria-label="Appearance settings"
              aria-expanded={themeOpen}
              title="Customize Theme & Glass Effect"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full glass-pill border-[#60A5FA]/35 hover:border-[var(--fl-accent)] text-xs font-semibold text-white hover:text-[#93C5FD] transition-all cursor-pointer shadow-[0_6px_20px_rgba(0,0,0,0.28)]"
            >
              <Palette className="w-4 h-4 text-[var(--fl-accent-light)]" />
              <span>Theme</span>
            </button>
            {themeOpen && (
              <div
                className="absolute right-0 mt-3 w-[356px] rounded-3xl border border-[var(--fl-border-strong)] p-4 z-50 shadow-2xl"
                style={{
                  backgroundColor: 'rgba(var(--fl-surface-rgb), 0.94)',
                  backdropFilter: 'blur(24px)',
                  WebkitBackdropFilter: 'blur(24px)',
                }}
              >
                <AppearanceSettings compact />
              </div>
            )}
          </div>

          <Link
            to="/discover"
            aria-label="Search Athletes"
            className="w-9 h-9 rounded-full glass-pill flex items-center justify-center text-white/85 hover:text-[#2563EB] transition-colors"
          >
            <Search className="w-4 h-4" />
          </Link>

          {user && profile ? (
            <>
              <Link
                to="/messages"
                aria-label="Direct Messages"
                title="Direct Messages"
                className="w-9 h-9 rounded-full glass-pill flex items-center justify-center text-white/85 hover:text-[#2563EB] transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
              </Link>
              <Link
                to={getDashboardRoute(profile.role)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-[#2563EB] text-[#08111E] hover:text-white text-[13px] font-semibold transition-all"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                title="Log out"
                className="w-9 h-9 rounded-full glass-pill flex items-center justify-center text-white/80 hover:text-[#2563EB] transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-[13px] font-medium text-white/85 hover:text-white px-2.5 transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#2563EB] text-[#08111E] hover:text-white text-[13px] font-semibold transition-all group"
              >
                Join FIELDLOG
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Right Controls: Visible Theme Button + Menu Toggle */}
        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setThemeOpen((v) => !v);
            }}
            aria-label="Customize Theme & Glass Effect"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full glass-pill border-[#60A5FA]/35 text-xs font-semibold text-white cursor-pointer"
          >
            <Palette className="w-4 h-4 text-[var(--fl-accent-light)]" />
            <span>Theme</span>
          </button>
          <button
            type="button"
            className="w-10 h-10 rounded-full glass-pill flex items-center justify-center text-white cursor-pointer"
            onClick={() => {
              setThemeOpen(false);
              setOpen((v) => !v);
            }}
            aria-label="Toggle menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Floating Appearance Popover */}
      {themeOpen && (
        <div className="md:hidden px-4 mt-2">
          <div className="rounded-3xl glass-panel p-4 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--fl-text)]">
                Appearance
              </span>
              <button
                type="button"
                onClick={() => setThemeOpen(false)}
                aria-label="Close appearance settings"
                className="p-1.5 rounded-full hover:bg-white/10 text-[var(--fl-text-muted)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <AppearanceSettings compact />
          </div>
        </div>
      )}

      {open && (
        <div className="md:hidden glass-nav px-4 py-5 space-y-2 mt-2">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `block text-sm font-medium px-4 py-2.5 rounded-2xl ${
                  isActive ? 'text-[#08111E] bg-white font-semibold' : 'text-white/85 hover:bg-white/10'
                }`
              }
              onClick={() => setOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-3 mt-2 border-t border-white/10">
            <div className="rounded-2xl glass-panel p-3.5 mb-3">
              <AppearanceSettings compact />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {user && profile ? (
              <>
                <Link
                  to={getDashboardRoute(profile.role)}
                  onClick={() => setOpen(false)}
                  className="text-center py-2.5 rounded-full bg-white text-[#08111E] text-sm font-semibold"
                >
                  Dashboard ({profile.role})
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="py-2.5 rounded-full border border-white/20 text-white/85 text-sm font-medium"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="text-center py-2.5 rounded-full border border-white/20 text-white text-sm font-medium">
                  Login
                </Link>
                <Link to="/register" onClick={() => setOpen(false)} className="text-center py-2.5 rounded-full bg-white text-[#08111E] text-sm font-semibold">
                  Join FIELDLOG
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
