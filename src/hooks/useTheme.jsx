import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';

export const THEME_OPTIONS = [
  {
    id: 'midnight-navy',
    label: 'Midnight Navy',
    desc: 'Deep navy & royal blue',
    swatch: ['#08111E', '#2563EB', '#60A5FA'],
  },
  {
    id: 'royal-blue',
    label: 'Royal Blue',
    desc: 'Bold electric cobalt',
    swatch: ['#09193A', '#3B82F6', '#93C5FD'],
  },
  {
    id: 'ocean',
    label: 'Ocean',
    desc: 'Deep marine & sky cyan',
    swatch: ['#061822', '#0EA5E9', '#38BDF8'],
  },
  {
    id: 'purple',
    label: 'Purple',
    desc: 'Velvet indigo & violet',
    swatch: ['#100B20', '#7C3AED', '#A78BFA'],
  },
  {
    id: 'emerald',
    label: 'Emerald',
    desc: 'Dark slate & emerald',
    swatch: ['#061A16', '#10B981', '#34D399'],
  },
  {
    id: 'light',
    label: 'Light Mode',
    desc: 'Clean bright editorial',
    swatch: ['#F4F7FB', '#2563EB', '#0F172A'],
  },
];

export const GLASS_OPTIONS = [
  {
    id: 'standard',
    label: 'Standard',
    desc: 'Solid surfaces, no blur',
  },
  {
    id: 'subtle',
    label: 'Subtle Glass',
    desc: 'Light transparency & soft blur',
  },
  {
    id: 'premium',
    label: 'Premium Glass',
    desc: 'Balanced glassmorphism & depth',
  },
  {
    id: 'ultra',
    label: 'Ultra Glass',
    desc: 'Deep blur & luminous layers',
  },
];

const DEFAULT_THEME = 'midnight-navy';
const DEFAULT_GLASS = 'premium';

const VALID_THEMES = new Set(THEME_OPTIONS.map((t) => t.id));
const VALID_GLASS = new Set(GLASS_OPTIONS.map((g) => g.id));

const ThemeContext = createContext(null);

function readInitial(key, fallback, validSet) {
  try {
    const val = localStorage.getItem(key);
    if (val && validSet.has(val)) return val;
  } catch {
    // ignore storage errors
  }
  return fallback;
}

export function ThemeProvider({ children }) {
  const { user } = useAuth();
  const [theme, setThemeState] = useState(() =>
    readInitial('fieldlog_theme', DEFAULT_THEME, VALID_THEMES)
  );
  const [glass, setGlassState] = useState(() =>
    readInitial('fieldlog_glass', DEFAULT_GLASS, VALID_GLASS)
  );
  const [savingPref, setSavingPref] = useState(false);

  // Sync data attributes on <html> immediately so CSS variables apply everywhere
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-glass', glass);
  }, [theme, glass]);

  // Load isolated preferences: visitors use global localStorage; signed-in users use per-user metadata/keys
  useEffect(() => {
    if (!user?.id) {
      setThemeState(readInitial('fieldlog_theme', DEFAULT_THEME, VALID_THEMES));
      setGlassState(readInitial('fieldlog_glass', DEFAULT_GLASS, VALID_GLASS));
      return;
    }

    const metaTheme = user.user_metadata?.fieldlog_theme;
    const metaGlass = user.user_metadata?.fieldlog_glass;
    const localUserTheme = readInitial(`fieldlog_theme_${user.id}`, null, VALID_THEMES);
    const localUserGlass = readInitial(`fieldlog_glass_${user.id}`, null, VALID_GLASS);
    const visitorTheme = readInitial('fieldlog_theme', DEFAULT_THEME, VALID_THEMES);
    const visitorGlass = readInitial('fieldlog_glass', DEFAULT_GLASS, VALID_GLASS);

    const hasAccountTheme = VALID_THEMES.has(metaTheme) || Boolean(localUserTheme);
    const hasAccountGlass = VALID_GLASS.has(metaGlass) || Boolean(localUserGlass);

    const nextTheme = VALID_THEMES.has(metaTheme)
      ? metaTheme
      : localUserTheme || visitorTheme;
    const nextGlass = VALID_GLASS.has(metaGlass)
      ? metaGlass
      : localUserGlass || visitorGlass;

    setThemeState(nextTheme);
    setGlassState(nextGlass);

    // First-time user without saved account prefs inherits visitor appearance cleanly
    if (!hasAccountTheme || !hasAccountGlass) {
      try {
        localStorage.setItem(`fieldlog_theme_${user.id}`, nextTheme);
        localStorage.setItem(`fieldlog_glass_${user.id}`, nextGlass);
      } catch {
        // ignore storage errors
      }
      supabase.auth
        .updateUser({ data: { fieldlog_theme: nextTheme, fieldlog_glass: nextGlass } })
        .catch(() => {});
    }
  }, [user?.id, user?.user_metadata?.fieldlog_theme, user?.user_metadata?.fieldlog_glass]);

  const persistPrefs = useCallback(
    async (nextTheme, nextGlass) => {
      try {
        if (user?.id) {
          // Keep visitor localStorage untouched so logging out restores visitor's preference
          localStorage.setItem(`fieldlog_theme_${user.id}`, nextTheme);
          localStorage.setItem(`fieldlog_glass_${user.id}`, nextGlass);
        } else {
          localStorage.setItem('fieldlog_theme', nextTheme);
          localStorage.setItem('fieldlog_glass', nextGlass);
        }
      } catch {
        // ignore storage errors
      }

      if (user?.id) {
        setSavingPref(true);
        try {
          await supabase.auth.updateUser({
            data: {
              fieldlog_theme: nextTheme,
              fieldlog_glass: nextGlass,
            },
          });
        } catch (err) {
          console.warn('[FIELDLOG] Could not sync theme preference to Supabase:', err);
        } finally {
          setSavingPref(false);
        }
      }
    },
    [user?.id]
  );

  const setTheme = useCallback(
    (nextTheme) => {
      if (!VALID_THEMES.has(nextTheme)) return;
      setThemeState(nextTheme);
      persistPrefs(nextTheme, glass);
    },
    [glass, persistPrefs]
  );

  const setGlass = useCallback(
    (nextGlass) => {
      if (!VALID_GLASS.has(nextGlass)) return;
      setGlassState(nextGlass);
      persistPrefs(theme, nextGlass);
    },
    [theme, persistPrefs]
  );

  const resetAppearance = useCallback(() => {
    setThemeState(DEFAULT_THEME);
    setGlassState(DEFAULT_GLASS);
    persistPrefs(DEFAULT_THEME, DEFAULT_GLASS);
  }, [persistPrefs]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        glass,
        setTheme,
        setGlass,
        resetAppearance,
        savingPref,
        themes: THEME_OPTIONS,
        glassLevels: GLASS_OPTIONS,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
