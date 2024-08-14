// services/user/api.ts

import fetchRequest from "@/shared/api/fetchRequest";
import {
  IShowUser,
  IUserCarResponse,
  IUserCars,
  IUserProfile,
  IVerifyLicence,
  IVerifyPassport,
} from "./interfaces";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_IP;

export const getUser = async (): Promise<IUserProfile> => {
  const url = `${BASE_URL}api/v1/user`;
  return fetchRequest<IUserProfile>(url, {});
};
export const getUserProfile = async (id: string): Promise<IShowUser> => {
  const url = `${BASE_URL}api/v1/profiles/${id}`;
  return fetchRequest<IShowUser>(url, {});
};
export const updateUser = async (userData: FormData): Promise<void> => {
  const url = `${BASE_URL}api/v1/user`;
  await fetchRequest<void>(url, {
    method: "PUT",

    body: userData,
  });
};

export const updateUserPartially = async (
  userData: FormData
): Promise<void> => {
  const url = `${BASE_URL}api/v1/user`;
  await fetchRequest<void>(url, {
    method: "PATCH",

    body: userData,
  });
};

export const getUserCars = async (): Promise<IUserCarResponse> => {
  const url = `${BASE_URL}api/v1/user/car`;
  return fetchRequest<IUserCarResponse>(url, {});
};

export const getUserCarById = async (): Promise<IUserCarResponse> => {
  const url = `${BASE_URL}api/v1/user/car`;
  return fetchRequest<IUserCarResponse>(url, {});
};
export const verifyPassword = async (
  data: FormData
): Promise<IVerifyPassport> => {
  const url = `${BASE_URL}api/v1/user/verify-passport`;
  return fetchRequest<IVerifyPassport>(url, {
    method: "PUT",
    body: data,
  });
};
export const verifyDriverLicense = async (
  data: FormData
): Promise<IVerifyLicence> => {
  const url = `${BASE_URL}api/v1/user/verify-driver-license`;
  return fetchRequest<IVerifyLicence>(url, {
    method: "PUT",
    body: data,
  });
};
