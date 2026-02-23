import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  readonly credits: number;
  readonly userId: string | null;
  readonly setCredits: (credits: number) => void;
  readonly setUserId: (id: string | null) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      credits: 0,
      userId: null,
      setCredits: (credits) => set({ credits }),
      setUserId: (userId) => set({ userId }),
    }),
    { name: 'auth-store' },
  ),
);
