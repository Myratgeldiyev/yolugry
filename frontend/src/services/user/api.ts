import { API_V1 } from '@/shared/config/env';
// services/user/api.ts

import fetchRequest from '@/shared/api/fetchRequest';
import {
  IShowUser,
  IUserCarResponse,
  IUserProfile,
  IVerifyLicence,
  IVerifyPassport,
} from './interfaces';

export const getUser = async (): Promise<IUserProfile> => {
  const url = `${API_V1}/user`;
  return fetchRequest<IUserProfile>(url, {});
};
export const getUserProfile = async (id: string): Promise<IShowUser> => {
  const url = `${API_V1}/profiles/${id}`;
  return fetchRequest<IShowUser>(url, {});
};

export const updateUser = async (
  userData: FormData,
  access: string,
): Promise<void> => {
  const url = `${API_V1}/user`;
  try {
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${access}`,
      },
      method: 'PUT',
      body: userData,
    });

    if (!response.ok) {
      if (response.status === 400) {
        const errorData = await response.json();
        const errorMessage = errorData.message || 'Must be older than 16 years';
        throw new Error(errorMessage);
      } else {
        throw new Error('An unexpected error occurred');
      }
    }
  } catch (error) {
    console.error('Error updating user:', error);
    if (error instanceof Error) {
      throw new Error(error.message);
    } else {
      throw new Error('An unknown error occurred');
    }
  }
};
export const updateUserPartially = async (
  userData: FormData,
): Promise<void> => {
  const url = `${API_V1}/user`;
  try {
    const response = await fetchRequest(url, {
      method: 'PATCH',
      body: userData,
    });
  } catch (error) {
    console.error('Error updating user:', error);
    if (error instanceof Error) {
      throw new Error(error.message);
    } else {
      throw new Error('An unknown error occurred');
    }
  }
};
export const getUserCars = async (): Promise<IUserCarResponse> => {
  const url = `${API_V1}/user/car`;
  return fetchRequest<IUserCarResponse>(url, {});
};

export const getUserCarById = async (): Promise<IUserCarResponse> => {
  const url = `${API_V1}/user/car`;
  return fetchRequest<IUserCarResponse>(url, {});
};
export const verifyPassword = async (
  data: FormData,
): Promise<IVerifyPassport> => {
  const url = `${API_V1}/user/verify-passport`;
  return fetchRequest<IVerifyPassport>(url, {
    method: 'PUT',
    body: data,
  });
};
export const verifyDriverLicense = async (
  data: FormData,
): Promise<IVerifyLicence> => {
  const url = `${API_V1}/user/verify-driver-license`;
  return fetchRequest<IVerifyLicence>(url, {
    method: 'PUT',
    body: data,
  });
};
