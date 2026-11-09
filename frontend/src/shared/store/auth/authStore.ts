import { sendRefreshToken } from '@/services/auth/api';
import { IRefreshToken } from '@/services/auth/interfaces';
import { create } from 'zustand';

interface StoreState {
  sendRefreshToken: (data: FormData) => Promise<IRefreshToken>;
  setError: (error: string | undefined) => void;
  error?: string;
}

const useAuthStore = create<StoreState>((set) => ({
  sendRefreshToken: async (data: FormData): Promise<IRefreshToken> => {
    try {
      return await sendRefreshToken(data);
    } catch (error) {
      set({ error: 'Error sending refresh token' });
      throw error;
    }
  },

  setError: (error: string | undefined) => set({ error }),
}));

export default useAuthStore;
