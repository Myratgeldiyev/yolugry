import {
  getCancelReasons,
  getUserSubscription,
} from '@/services/subscriptions/api';
import { ICancelReasons, IUserSub } from '@/services/subscriptions/interfaces';
import { create } from 'zustand';

interface P {
  getUserSub: () => Promise<IUserSub>;
  getCancelReasons: () => Promise<ICancelReasons[]>;
}

const useSubStore = create<P>(() => ({
  getUserSub: () => getUserSubscription(),
  getCancelReasons: () => getCancelReasons(),
}));

export default useSubStore;
