import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { z } from 'zod';

// Display preferences are per-device conveniences, so localStorage is enough (plan: "lưu ở desktop").
const Preferences = z.object({
  theme: z.enum(['light', 'dark', 'system']).catch('light'),
  density: z.enum(['standard', 'compact']).catch('standard'),
});
export type Preferences = z.infer<typeof Preferences>;
export type Theme = Preferences['theme'];

const KEY = 'channelcue.preferences';
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

function load(): Preferences {
  try {
    return Preferences.parse(JSON.parse(localStorage.getItem(KEY) ?? '{}'));
  } catch {
    return Preferences.parse({});
  }
}

function apply(p: Preferences): void {
  const dark = p.theme === 'dark' || (p.theme === 'system' && systemDark.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.density = p.density;
}

const Ctx = createContext<{ prefs: Preferences; update(patch: Partial<Preferences>): void } | null>(
  null,
);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState(load);

  useEffect(() => {
    apply(prefs);
    try {
      localStorage.setItem(KEY, JSON.stringify(prefs));
    } catch {
      // Storage unavailable: the choice still applies for this session.
    }
    const onSystemChange = () => apply(prefs);
    systemDark.addEventListener('change', onSystemChange);
    return () => systemDark.removeEventListener('change', onSystemChange);
  }, [prefs]);

  const update = (patch: Partial<Preferences>) => setPrefs((p) => ({ ...p, ...patch }));
  return <Ctx.Provider value={{ prefs, update }}>{children}</Ctx.Provider>;
}

export function usePreferences() {
  const value = useContext(Ctx);
  if (!value) throw new Error('usePreferences needs PreferencesProvider');
  return value;
}
