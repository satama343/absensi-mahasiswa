import { create } from 'zustand';
import type { User, UserRole } from '@/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (role: UserRole, email: string, password: string) => boolean;
  logout: () => void;
}

const MOCK_USERS: Record<string, User> = {
  'admin@attendx.com': {
    id: '1',
    name: 'Budi Santoso, M.Kom',
    email: 'admin@attendx.com',
    role: 'admin',
    avatar: undefined,
  },
  'mhs@attendx.com': {
    id: '2',
    name: 'Ahmad Fauzi',
    email: 'mhs@attendx.com',
    role: 'mahasiswa',
    nim: '2021001',
    kelas: 'IF-1',
    avatar: undefined,
  },
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  login: (role, email, password) => {
    const user = MOCK_USERS[email.toLowerCase()];
    if (user && user.role === role && password === 'password') {
      set({ user, isAuthenticated: true });
      return true;
    }
    return false;
  },
  logout: () => set({ user: null, isAuthenticated: false }),
}));
