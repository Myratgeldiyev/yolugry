import { API_V1 } from '@/shared/config/env';
import fetchRequest from '@/shared/api/fetchRequest';
import {
  ICancelReasons,
  ICreatePay,
  IPaymentStatus,
  IPlans,
  IUserSub,
} from './interfaces';

const json = (body: unknown) => ({
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

export const getPlans = (): Promise<IPlans[]> =>
  fetchRequest<IPlans[]>(`${API_V1}/subscriptions/plans`, {});

export const getUserSubscription = (): Promise<IUserSub> =>
  fetchRequest<IUserSub>(`${API_V1}/user/subscription`, {}, true);

/** Starts Stripe Checkout; redirect the browser to `formUrl`. */
export const createPayment = (planId: string): Promise<ICreatePay> =>
  fetchRequest<ICreatePay>(
    `${API_V1}/payment/create`,
    { method: 'POST', ...json({ plan_id: planId }) },
    true,
  );

export const getPaymentStatus = (orderId: string): Promise<IPaymentStatus> =>
  fetchRequest<IPaymentStatus>(`${API_V1}/payment/${orderId}`, {}, true);

export const activateGiftCard = (code: string): Promise<IUserSub> =>
  fetchRequest<IUserSub>(
    `${API_V1}/giftcard/activate`,
    { method: 'PUT', ...json({ code }) },
    true,
  );

export const getCancelReasons = async (): Promise<ICancelReasons[]> => {
  const url = `${API_V1}/cancel-reasons`;
  return fetchRequest<ICancelReasons[]>(url, {});
};
