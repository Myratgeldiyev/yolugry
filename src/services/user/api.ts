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
  try {
    const response = await fetch(url, {
      method: "PUT",
      body: userData,
    });

    if (!response.ok) {
      if (response.status === 400) {
        const errorData = await response.json();
        const errorMessage = errorData.message || "Must be older than 16 years";
        throw new Error(errorMessage);
      } else {
        throw new Error("An unexpected error occurred");
      }
    }
  } catch (error) {
    console.error("Error updating user:", error);
    if (error instanceof Error) {
      throw new Error(error.message);
    } else {
      throw new Error("An unknown error occurred");
    }
  }
};
export const updateUserPartially = async (
  userData: FormData
): Promise<void> => {
  const url = `${BASE_URL}api/v1/user`;
  try {
    const response = await fetch(url, {
      method: "PATCH",
      body: userData,
    });

    if (!response.ok) {
      if (response.status === 400) {
        const errorData = await response.json();
        const errorMessage = errorData.message || "Must be older than 16 years";
        throw new Error(errorMessage);
      } else {
        throw new Error("An unexpected error occurred");
      }
    }
  } catch (error) {
    console.error("Error updating user:", error);
    if (error instanceof Error) {
      throw new Error(error.message);
    } else {
      throw new Error("An unknown error occurred");
    }
  }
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
