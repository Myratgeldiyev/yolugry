import {
  getUser,
  getUserCarById,
  getUserCars,
  getUserProfile,
  updateUser,
  updateUserPartially,
  verifyDriverLicense,
  verifyPassword,
} from '@/services/user/api';
import {
  IShowUser,
  IUserCarResponse,
  IUserProfile,
  IVerifyLicence,
  IVerifyPassport,
} from '@/services/user/interfaces';
import { create } from 'zustand';

interface UserState {
  getUser: () => Promise<IUserProfile>;
  getUserProfile: (id: string) => Promise<IShowUser>;
  updateUser: (userData: FormData, access: string) => Promise<void>;
  updateUserPartially: (userData: FormData) => Promise<void>;
  getUserCars: () => Promise<IUserCarResponse>;
  getUserCarById: () => Promise<IUserCarResponse>;
  verifyPassword: (data: FormData) => Promise<IVerifyPassport>;
  verifyLicense: (data: FormData) => Promise<IVerifyLicence>;
  error?: string;
}

const useUserStore = create<UserState>((set) => ({
  getUser: async (): Promise<IUserProfile> => {
    try {
      const data = await getUser();
      return data;
    } catch (error) {
      set({ error: 'Error fetching user' });
      throw error;
    }
  },
  getUserProfile: async (id: string): Promise<IShowUser> => {
    try {
      const data = await getUserProfile(id);
      return data;
    } catch (error) {
      set({ error: 'Error fetching' });
      throw error;
    }
  },
  updateUser: async (userData: FormData, access: string) => {
    try {
      await updateUser(userData, access);
      set({ error: undefined });
    } catch (error) {
      set({ error: 'Error during update' });
      throw error;
    }
  },
  updateUserPartially: async (userData: FormData) => {
    try {
      await updateUserPartially(userData);
      set({ error: undefined });
    } catch (error) {
      set({ error: 'Error during update' });
      throw error;
    }
  },
  getUserCars: async (): Promise<IUserCarResponse> => {
    try {
      const data = await getUserCars();
      return data;
    } catch (error) {
      set({ error: 'Error during fetch' });
      throw error;
    }
  },
  getUserCarById: async (): Promise<IUserCarResponse> => {
    try {
      const data = await getUserCarById();
      return data;
    } catch (error) {
      set({ error: 'Error during fetch' });
      throw error;
    }
  },
  verifyPassword: async (data: FormData): Promise<IVerifyPassport> => {
    try {
      const response = await verifyPassword(data);
      return response;
    } catch (error) {
      set({ error: 'Error during vrify passport' });
      throw error;
    }
  },
  verifyLicense: async (data: FormData): Promise<IVerifyLicence> => {
    try {
      const response = await verifyDriverLicense(data);
      return response;
    } catch (error) {
      set({ error: 'Error during vrify passport' });
      throw error;
    }
  },
}));

export default useUserStore;
