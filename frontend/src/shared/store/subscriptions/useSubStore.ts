import {
  createPayment,
  createSubscription,
  getBanks,
  getCancelReasons,
  getPlans,
  getUserSubscription,
} from '@/services/subscriptions/api';
import {
  IBank,
  ICancelReasons,
  ICreatePay,
  IPlans,
  IUserSub,
} from '@/services/subscriptions/interfaces';
import { create } from 'zustand';
import { activateGiftCard } from '../../../services/subscriptions/api';

interface P {
  getBanks: () => Promise<IBank[]>;
  getPlans: (id: string) => Promise<IPlans[]>;
  getUserSub: () => Promise<IUserSub>;
  createPayment: (data: FormData) => Promise<ICreatePay>;
  createSub: (data: FormData) => Promise<void>;
  activateGiftCard: (code: string) => Promise<void>;
  getCancelReasons: () => Promise<ICancelReasons[]>;
}

const useSubStore = create<P>((set) => ({
  getBanks: async (): Promise<IBank[]> => {
    try {
      const result = await getBanks();
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getPlans: async (id: string): Promise<IPlans[]> => {
    try {
      const result = await getPlans(id);
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getUserSub: async (): Promise<IUserSub> => {
    try {
      const result = await getUserSubscription();
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  createPayment: async (data: FormData): Promise<ICreatePay> => {
    try {
      const response = await createPayment(data);
      return response;
    } catch (error) {
      throw error;
    }
  },
  createSub: async (data: FormData) => {
    try {
      const response = await createSubscription(data);
      return response;
    } catch (error) {
      throw error;
    }
  },
  activateGiftCard: async (code: string) => {
    try {
      const response = await activateGiftCard(code);
      return response;
    } catch (error) {
      throw error;
    }
  },
  getCancelReasons: async () => {
    try {
      const response = await getCancelReasons();
      return response;
    } catch (error) {
      throw error;
    }
  },
}));

export default useSubStore;
