import fetchRequest from "@/shared/api/fetchRequest";
import {
  IBank,
  ICancelReasons,
  ICreatePay,
  IPlans,
  IUserSub,
} from "./interfaces";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_IP;

export const getBanks = async (): Promise<IBank[]> => {
  const url = `${BASE_URL}api/v1/banks`;
  return fetchRequest<IBank[]>(url, {});
};

export const getPlans = async (id: string): Promise<IPlans[]> => {
  const url = `${BASE_URL}api/v1/subscriptions/plans`;
  return fetchRequest<IPlans[]>(url, {});
};
export const getUserSubscription = async (): Promise<IUserSub> => {
  const url = `${BASE_URL}api/v1/user/subscription`;
  return fetchRequest<IUserSub>(url, {});
};
export const createPayment = async (data: FormData): Promise<ICreatePay> => {
  const url = `${BASE_URL}api/v1/payment/create`;
  return fetchRequest<ICreatePay>(url, {
    method: "POST",
    body: data,
  }).then((response) => response);
};
export const createSubscription = async (data: FormData): Promise<void> => {
  const url = `${BASE_URL}api/v1/subscription/create`;
  return fetchRequest<void>(url, {
    method: "POST",
    body: data,
  });
};
export const activateGiftCard = async (code: string): Promise<void> => {
  const url = `${BASE_URL}api/v1/giftcard/activate`;
  return fetchRequest<void>(url, {
    method: "PUT",
  });
};
export const getCancelReasons = async (): Promise<ICancelReasons[]> => {
  const url = `${BASE_URL}api/v1/cancel-reasons`;
  return fetchRequest<ICancelReasons[]>(url, {});
};
