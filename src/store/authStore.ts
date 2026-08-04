import { create } from 'zustand';

export interface AuthUser {
  email: string;
  role: 'ADMIN' | 'CLIENT';
  clientId: string | null;
  token: string;
}

interface AuthStore {
  user: AuthUser | null;
  setUser: (user: AuthUser) => void;
  logout: () => void;
}

const STORAGE_KEY = 'mrh_auth';

function loadUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    // Discard tokens with unrecognised roles (e.g. old lowercase 'admin')
    if (parsed.role !== 'ADMIN' && parsed.role !== 'CLIENT') {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export const useAuthStore = create<AuthStore>(() => ({
  user: loadUser(),

  setUser: (user: AuthUser) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    useAuthStore.setState({ user });
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEY);
    useAuthStore.setState({ user: null });
  },
}));
