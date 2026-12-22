import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, Search, LogOut, LayoutDashboard, ArrowUpRight, MessageSquare } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { signOut } from '../../services/authService';
import { getDashboardRoute } from '../shared/ProtectedRoute';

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
  const [scrolled, setScrolled] = useState(false);
  const isHome = location.pathname === '/';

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
          <span className="w-2.5 h-2.5 rounded-full bg-[#E86A2C] group-hover:scale-125 transition-transform" />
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
                    ? 'bg-white text-[#0D1319] font-semibold'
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
          <Link
            to="/discover"
            aria-label="Search Athletes"
            className="w-9 h-9 rounded-full glass-pill flex items-center justify-center text-white/85 hover:text-[#E86A2C] transition-colors"
          >
            <Search className="w-4 h-4" />
          </Link>

          {user && profile ? (
            <>
              <Link
                to="/messages"
                aria-label="Direct Messages"
                title="Direct Messages"
                className="w-9 h-9 rounded-full glass-pill flex items-center justify-center text-white/85 hover:text-[#E86A2C] transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
              </Link>
              <Link
                to={getDashboardRoute(profile.role)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-[#E86A2C] text-[#0D1319] hover:text-white text-[13px] font-semibold transition-all"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                title="Log out"
                className="w-9 h-9 rounded-full glass-pill flex items-center justify-center text-white/80 hover:text-[#E86A2C] transition-colors cursor-pointer"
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
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#E86A2C] text-[#0D1319] hover:text-white text-[13px] font-semibold transition-all group"
              >
                Join FIELDLOG
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="md:hidden w-10 h-10 rounded-full glass-pill flex items-center justify-center text-white cursor-pointer"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden glass-nav px-4 py-5 space-y-2 mt-2">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `block text-sm font-medium px-4 py-2.5 rounded-2xl ${
                  isActive ? 'text-[#0D1319] bg-white font-semibold' : 'text-white/85 hover:bg-white/10'
                }`
              }
              onClick={() => setOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-3 mt-2 border-t border-white/10 flex flex-col gap-2">
            {user && profile ? (
              <>
                <Link
                  to={getDashboardRoute(profile.role)}
                  onClick={() => setOpen(false)}
                  className="text-center py-2.5 rounded-full bg-white text-[#0D1319] text-sm font-semibold"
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
                <Link to="/register" onClick={() => setOpen(false)} className="text-center py-2.5 rounded-full bg-white text-[#0D1319] text-sm font-semibold">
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
