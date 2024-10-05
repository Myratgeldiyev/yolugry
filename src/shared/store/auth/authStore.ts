import {
  checkVerification,
  sendPhoneNumber,
  sendRefreshToken,
} from '@/services/auth/api';
import {
  CheckingProps,
  IRefreshToken,
  VerifyResponse,
} from '@/services/auth/interfaces';
import { create } from 'zustand';

interface StoreState {
  sendPhoneNumber: (phone: string) => Promise<VerifyResponse>;
  checkVerification: (unique_id: string | null) => Promise<CheckingProps>;
  sendRefreshToken: (data: FormData) => Promise<IRefreshToken>;
  setError: (error: string | undefined) => void;
  error?: string;
}

const useAuthStore = create<StoreState>((set) => ({
  sendPhoneNumber: async (phone: string): Promise<VerifyResponse> => {
    try {
      const data = await sendPhoneNumber(phone);
      set({ error: undefined });
      return data;
    } catch (error) {
      set({ error: 'Error sending sms' });
      throw error;
    }
  },

  checkVerification: async (
    unique_id: string | null,
  ): Promise<CheckingProps> => {
    try {
      const data = await checkVerification(unique_id);
      return data;
    } catch (error) {
      set({ error: 'Error checking verification' });
      throw error;
    }
  },

  sendRefreshToken: async (data: FormData): Promise<IRefreshToken> => {
    try {
      const response = await sendRefreshToken(data);
      return response;
    } catch (error) {
      set({ error: 'Error sending refresh token' });
      throw error;
    }
  },

  setError: (error: string | undefined) => set({ error }),
}));

export default useAuthStore;
