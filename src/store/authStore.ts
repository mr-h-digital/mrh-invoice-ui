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
    return raw ? (JSON.parse(raw) as AuthUser) : null;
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
