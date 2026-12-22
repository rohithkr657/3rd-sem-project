import React from 'react';
import { Check, Palette, RotateCcw, Sparkles } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';

/**
 * Reusable Appearance Customization panel (Colour Theme + Glass Effect).
 * Works in both full-width Settings card mode and compact Navbar popover mode.
 */
export function AppearanceSettings({ compact = false }) {
  const { theme, glass, setTheme, setGlass, resetAppearance, savingPref, themes, glassLevels } =
    useTheme();

  return (
    <div className={compact ? 'space-y-4' : 'space-y-6'}>
      {/* Colour Theme Section */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-[var(--fl-accent)]" />
            <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--fl-text)]">
              Colour Theme
            </h4>
          </div>
          {savingPref && (
            <span className="text-[10px] text-[var(--fl-text-muted)]">Saving…</span>
          )}
        </div>

        <div className={compact ? 'grid grid-cols-2 gap-2' : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5'}>
          {themes.map((item) => {
            const active = theme === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTheme(item.id)}
                className={`relative flex items-center gap-2.5 rounded-2xl border p-2.5 text-left transition-all cursor-pointer ${
                  active
                    ? 'border-[var(--fl-accent)] bg-[var(--fl-accent-soft)] shadow-[0_0_0_1px_var(--fl-accent)]'
                    : 'border-[var(--fl-border)] bg-[var(--fl-surface-muted)] hover:border-[var(--fl-border-strong)]'
                }`}
              >
                <div className="flex -space-x-1.5 shrink-0">
                  {item.swatch.map((hex, i) => (
                    <span
                      key={i}
                      className="w-4 h-4 rounded-full border border-white/25"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold text-[var(--fl-text)] leading-tight whitespace-nowrap">{item.label}</p>
                  {!compact && (
                    <p className="text-[10px] text-[var(--fl-text-muted)] truncate">{item.desc}</p>
                  )}
                </div>
                {active && (
                  <span className="w-4 h-4 rounded-full bg-[var(--fl-accent)] text-white flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Glass Effect Section */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[var(--fl-accent)]" />
          <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--fl-text)]">
            Glass Effect
          </h4>
        </div>

        <div className={compact ? 'grid grid-cols-2 gap-2' : 'grid grid-cols-1 sm:grid-cols-2 gap-2.5'}>
          {glassLevels.map((lvl) => {
            const active = glass === lvl.id;
            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setGlass(lvl.id)}
                className={`rounded-2xl border p-3 text-left transition-all cursor-pointer flex items-start justify-between gap-2 ${
                  active
                    ? 'border-[var(--fl-accent)] bg-[var(--fl-accent-soft)] shadow-[0_0_0_1px_var(--fl-accent)]'
                    : 'border-[var(--fl-border)] bg-[var(--fl-surface-muted)] hover:border-[var(--fl-border-strong)]'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--fl-text)]">{lvl.label}</p>
                  <p className="text-[10px] text-[var(--fl-text-muted)] mt-0.5 leading-snug">
                    {lvl.desc}
                  </p>
                </div>
                {active && (
                  <span className="w-4 h-4 rounded-full bg-[var(--fl-accent)] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-2.5 h-2.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Reset Action */}
      <div className="flex items-center justify-between pt-2 border-t border-[var(--fl-border)]">
        <p className="text-[10px] text-[var(--fl-text-muted)]">
          Changes apply &amp; save automatically.
        </p>
        <button
          type="button"
          onClick={resetAppearance}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--fl-text-muted)] hover:text-[var(--fl-text)] cursor-pointer transition-colors"
        >
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>
    </div>
  );
}
