import { create } from 'zustand';
import { User } from '../@types/auth';
import { authApi, apiClient } from '../api';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  checkAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,

  login: async (username: string, password: string) => {
    set({ isLoading: true });

    try {
      const response = await authApi.login({ username, password });

      if (response.data) {
        // Save user to localStorage
        if (typeof window !== 'undefined') {
          localStorage.setItem('auth_user', JSON.stringify({
            username: response.data.username,
            sessionId: response.data.sessionId,
          }));
        }

        set({
          user: {
            username: response.data.username,
            isAuthenticated: true,
          },
          isAuthenticated: true,
          isLoading: false,
        });
        return { success: true };
      }

      set({ isLoading: false });
      return { success: false, error: response.error || 'Login failed' };
    } catch (error) {
      set({ isLoading: false });
      return {
        success: false,
        error: error instanceof Error ? error.message : 'An error occurred',
      };
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await authApi.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear user from localStorage
      if (typeof window !== 'undefined') {
        localStorage.removeItem('auth_user');
      }
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  checkAuth: () => {
    const token = apiClient.getToken();
    if (token) {
      set({ isAuthenticated: true });
    }
  },
}));
