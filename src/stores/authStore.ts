import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getUserProfile } from '@/api/jikan';
import type { MalUserProfile } from '@/api/types';

interface AuthState {
  malUsername: string | null;
  userProfile: MalUserProfile | null;
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
  connectUser: (username: string) => Promise<boolean>;
  disconnect: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      malUsername: null,
      userProfile: null,
      isConnected: false,
      isLoading: false,
      error: null,

      connectUser: async (username: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await getUserProfile(username);
          set({
            malUsername: response.data.username,
            userProfile: response.data,
            isConnected: true,
            isLoading: false,
            error: null,
          });
          return true;
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Failed to connect';
          set({
            isLoading: false,
            error: message,
            isConnected: false,
            malUsername: null,
            userProfile: null,
          });
          return false;
        }
      },

      disconnect: () => {
        set({
          malUsername: null,
          userProfile: null,
          isConnected: false,
          isLoading: false,
          error: null,
        });
        // Clear other stores' persisted data on disconnect
        localStorage.removeItem('anitracker-user-list');
        localStorage.removeItem('anitracker-history');
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'anitracker-auth',
      partialize: (state) => ({
        malUsername: state.malUsername,
        userProfile: state.userProfile,
        isConnected: state.isConnected,
      }),
    }
  )
);
