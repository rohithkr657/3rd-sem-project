import React from 'react';
import { Navbar } from './Navbar';
import { StatusBadge } from '../ui/Badge';
import { useAuth } from '../../hooks/useAuth';

export function DashboardLayout({ title, subtitle, tabs = [], activeTab, onTabChange, children }) {
  const { profile } = useAuth();

  return (
    <div className="min-h-screen flex flex-col field-grid-bg">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-14">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-7">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-pill text-[11px] font-semibold uppercase tracking-widest text-[#F0444D] mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F0444D]" />
              Workspace
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">{title}</h1>
              {profile?.role && <StatusBadge status={profile.role} />}
            </div>
            {subtitle && <p className="text-sm text-[#A5B8C8] mt-1.5 max-w-2xl">{subtitle}</p>}
          </div>
        </div>

        {tabs.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-2 mb-7">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange?.(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-[#F0444D] text-[#040812] font-semibold shadow-[0_8px_24px_rgba(240,68,77,0.28)]'
                      : 'glass-pill text-[#CBD8E4] hover:text-white hover:border-[#F0444D]/40'
                  }`}
                >
                  {Icon && <Icon className="w-4 h-4" />}
                  {tab.label}
                  {tab.count !== undefined && tab.count > 0 && (
                    <span
                      className={`text-[11px] px-1.5 py-0.5 rounded-full ${
                        isActive ? 'bg-[#040812]/15 text-[#040812]' : 'bg-white/10 text-white'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        <div className="animate-fade-up">{children}</div>
      </main>
    </div>
  );
}
