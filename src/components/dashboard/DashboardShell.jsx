import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Search, Mail, Settings, LogOut, Home, Palette } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { signOut } from '../../services/authService';
import { getPublicAvatarUrl } from '../../services/mediaService';
import { getInitials } from '../../utils/formatters';
import { AppearanceSettings } from '../shared/AppearanceSettings';

export function DashboardShell({
  title,
  tabs = [],
  activeTab,
  onTabChange,
  notificationCount = 0,
  onNotificationClick,
  onSettingsClick,
  onSearchClick,
  children,
}) {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [hoveredId, setHoveredId] = useState(null);
  const [themeOpen, setThemeOpen] = useState(false);
  const themeRef = useRef(null);
  const avatarUrl = getPublicAvatarUrl(profile?.avatar_path);

  useEffect(() => {
    const onOutside = (e) => {
      if (themeRef.current && !themeRef.current.contains(e.target)) setThemeOpen(false);
    };
    if (themeOpen) document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [themeOpen]);

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen w-full bg-transparent p-2 sm:p-4 lg:p-6 flex items-stretch justify-center">
      {/* Large Rounded Glass Dashboard Container matching reference image */}
      <div className="w-full max-w-[1440px] rounded-[24px] sm:rounded-[32px] bg-[#141D26]/78 backdrop-blur-2xl border border-white/[0.11] shadow-[0_32px_90px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.08)] flex flex-col md:flex-row overflow-hidden min-h-[calc(100vh-3rem)]">
        {/* Compact Vertical Left Sidebar (Desktop) */}
        <aside
          aria-label="Dashboard Navigation"
          className="hidden md:flex flex-col items-center justify-between w-[72px] shrink-0 m-3 rounded-[24px] bg-[#0B172A]/92 border border-white/[0.06] py-5 px-2 select-none"
        >
          {/* Brand Monogram */}
          <div className="flex flex-col items-center gap-6">
            <Link
              to="/"
              title="FIELDLOG Home"
              className="w-10 h-10 rounded-xl bg-white/[0.06] hover:bg-[#2563EB]/20 border border-white/10 hover:border-[#2563EB]/50 flex items-center justify-center transition-all group"
            >
              <span className="font-display font-extrabold text-xs tracking-tighter text-white group-hover:text-[#2563EB]">
                FL
              </span>
            </Link>

            {/* Primary Nav Icons */}
            <nav className="flex flex-col items-center gap-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <div
                    key={tab.id}
                    className="relative"
                    onMouseEnter={() => setHoveredId(tab.id)}
                    onMouseLeave={() => setHoveredId(null)}
                  >
                    <button
                      type="button"
                      onClick={() => onTabChange?.(tab.id)}
                      aria-label={tab.label}
                      className={`relative w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-200 cursor-pointer ${
                        isActive
                          ? 'bg-white/[0.14] text-white border border-white/25 shadow-[0_6px_18px_rgba(0,0,0,0.45),0_0_14px_rgba(37,99,235,0.16)]'
                          : 'text-[#8B909B] hover:text-white hover:bg-white/[0.07]'
                      }`}
                    >
                      {Icon && <Icon className="w-[18px] h-[18px]" />}
                      {tab.count > 0 && !isActive && (
                        <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-[#60A5FA]" />
                      )}
                    </button>

                    {/* Clean hover tooltip */}
                    {hoveredId === tab.id && (
                      <div className="pointer-events-none absolute left-14 top-1/2 -translate-y-1/2 z-50 px-3 py-1.5 rounded-xl bg-[#0B172A] border border-white/15 text-xs font-medium text-white whitespace-nowrap shadow-xl flex items-center gap-2">
                        {tab.label}
                        {tab.count > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full bg-[#2563EB]/20 text-[#2563EB] text-[10px]">
                            {tab.count}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Bottom Utility Icons */}
          <div className="flex flex-col items-center gap-2 pt-4 border-t border-white/[0.07]">
            <button
              type="button"
              onClick={onNotificationClick}
              title="Notifications"
              className="relative w-10 h-10 rounded-xl text-[#8B909B] hover:text-white hover:bg-white/[0.07] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Bell className="w-[18px] h-[18px]" />
              {notificationCount > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#3B82F6] ring-2 ring-[#0B0C10]" />
              )}
            </button>
            <button
              type="button"
              onClick={onSettingsClick}
              title="Settings / Profile"
              className="w-10 h-10 rounded-xl text-[#8B909B] hover:text-white hover:bg-white/[0.07] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Settings className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              className="w-10 h-10 rounded-xl text-[#8B909B] hover:text-red-300 hover:bg-red-500/10 flex items-center justify-center transition-colors cursor-pointer"
            >
              <LogOut className="w-[17px] h-[17px]" />
            </button>
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="flex-1 min-w-0 flex flex-col px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
          {/* Top Header Bar */}
          <header className="flex items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3 min-w-0">
              <Link
                to="/"
                className="md:hidden w-9 h-9 rounded-xl bg-[#0B172A]/85 border border-white/10 flex items-center justify-center shrink-0"
                title="Home"
              >
                <Home className="w-4 h-4 text-[#2563EB]" />
              </Link>
              <h1 className="text-xl sm:text-2xl lg:text-[28px] font-bold text-white tracking-tight truncate">
                {title}
              </h1>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Theme & Glass Effect Popover (available on all dashboards) */}
              <div className="relative" ref={themeRef}>
                <button
                  type="button"
                  onClick={() => setThemeOpen((v) => !v)}
                  title="Theme & Glass Effect"
                  aria-label="Appearance settings"
                  className="w-9 h-9 rounded-full hover:bg-white/[0.09] text-[#CBD0DA] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Palette className="w-[18px] h-[18px]" />
                </button>
                {themeOpen && (
                  <div className="absolute right-0 mt-3 w-[310px] sm:w-[320px] rounded-3xl glass-panel p-4 z-50">
                    <AppearanceSettings compact />
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={onNotificationClick}
                title="Inbox / Updates"
                className="relative w-9 h-9 rounded-full hover:bg-white/[0.09] text-[#CBD0DA] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <Mail className="w-[18px] h-[18px]" />
                {notificationCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#2563EB]" />
                )}
              </button>

              <button
                type="button"
                onClick={onSearchClick || (() => navigate('/discover'))}
                title="Search Athletes"
                className="w-9 h-9 rounded-full hover:bg-white/[0.09] text-[#CBD0DA] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <Search className="w-[18px] h-[18px]" />
              </button>

              <button
                type="button"
                onClick={onSettingsClick}
                title={`${profile?.full_name || 'User'} (${profile?.role || ''})`}
                className="w-9 h-9 rounded-full overflow-hidden border border-white/20 hover:border-[#2563EB]/70 transition-colors shrink-0 cursor-pointer"
              >
                {avatarUrl ? (
                  <img src={avatarUrl} alt={profile?.full_name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#2563EB] to-[#1E3A8A] flex items-center justify-center text-[11px] font-extrabold text-white">
                    {getInitials(profile?.full_name)}
                  </div>
                )}
              </button>
            </div>
          </header>

          {/* Mobile Horizontal Icon Tabs */}
          <div className="md:hidden flex items-center gap-2 overflow-x-auto pb-3 mb-4 -mx-1 px-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange?.(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#2563EB] text-white font-semibold'
                      : 'bg-[#0B172A]/70 text-[#B4BAC6] border border-white/10'
                  }`}
                >
                  {Icon && <Icon className="w-3.5 h-3.5" />}
                  {tab.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs text-red-300 bg-red-500/10 border border-red-400/20 shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Dashboard Body */}
          <div className="flex-1 min-w-0 animate-fade-up">{children}</div>
        </div>
      </div>
    </div>
  );
}
