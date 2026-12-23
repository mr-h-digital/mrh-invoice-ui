import { createContext } from 'react';

export type ThemePreference = 'dark' | 'light' | 'system';

export interface AppearanceContextValue {
  preference: ThemePreference;
  resolvedTheme: Exclude<ThemePreference, 'system'>;
  setPreference: (preference: ThemePreference) => boolean;
}

export const AppearanceContext = createContext<AppearanceContextValue | null>(null);
