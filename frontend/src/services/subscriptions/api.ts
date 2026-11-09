import { API_V1 } from '@/shared/config/env';
import fetchRequest from '@/shared/api/fetchRequest';
import {
  IBank,
  ICancelReasons,
  ICreatePay,
  IPlans,
  IUserSub,
} from './interfaces';

export const getBanks = async (): Promise<IBank[]> => {
  const url = `${API_V1}/banks`;
  return fetchRequest<IBank[]>(url, {});
};

export const getPlans = async (id: string): Promise<IPlans[]> => {
  const url = `${API_V1}/subscriptions/plans`;
  return fetchRequest<IPlans[]>(url, {});
};
export const getUserSubscription = async (): Promise<IUserSub> => {
  const url = `${API_V1}/user/subscription`;
  return fetchRequest<IUserSub>(url);
};
export const createPayment = async (data: FormData): Promise<ICreatePay> => {
  const url = `${API_V1}/payment/create`;
  return fetchRequest<ICreatePay>(url, {
    method: 'POST',
    body: data,
  }).then((response) => response);
};
export const createSubscription = async (data: FormData): Promise<void> => {
  const url = `${API_V1}/subscription/create`;
  return fetchRequest<void>(url, {
    method: 'POST',
    body: data,
  });
};
export const activateGiftCard = async (code: string): Promise<void> => {
  const url = `${API_V1}/giftcard/activate`;
  return fetchRequest<void>(url, {
    method: 'PUT',
  });
};
export const getCancelReasons = async (): Promise<ICancelReasons[]> => {
  const url = `${API_V1}/cancel-reasons`;
  return fetchRequest<ICancelReasons[]>(url, {});
};
