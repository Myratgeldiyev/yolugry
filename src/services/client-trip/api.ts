import fetchRequest from '@/shared/api/fetchRequest';
import { ITripResponse } from '../trips/interfaces';
import { IBookReq } from './interfaces';
import { IDriverTrips } from '../driver-trip/interfaces';

const BASE_URL = process.env.NEXT_PUBLIC_BASE_IP;
export const getClientTrips = async (): Promise<IDriverTrips[]> => {
  const url = `${BASE_URL}api/v1/client-trips`;
  return fetchRequest<IDriverTrips[]>(url, {});
};
export const getClientTripHistory = async (): Promise<IDriverTrips[]> => {
  const url = `${BASE_URL}api/v1/client-trips/history`;
  return fetchRequest<IDriverTrips[]>(url, {});
};
export const getClientTripById = async (id: string): Promise<ITripResponse> => {
  const url = `${BASE_URL}api/v1/client-trips/${id}`;
  return fetchRequest<ITripResponse>(url, {});
};
export const getClientTripHistoryById = async (
  id: string,
): Promise<ITripResponse> => {
  const url = `${BASE_URL}api/v1/client-trips/history/${id}`;
  return fetchRequest<ITripResponse>(url, {});
};
const isResponseData = (data: unknown): data is IBookReq => {
  return typeof data === 'object' && data !== null && 'message' in data;
};

export const bookTheTrip = async (
  id: string,
  data: FormData,
  accessToken: string,
): Promise<{ message: string }> => {
  const url = `${BASE_URL}api/v1/client-trips/book/${id}`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      body: data,
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (response.ok) {
      const responseData: unknown = await response.json();
      if (isResponseData(responseData)) {
        return responseData;
      } else {
        return { message: 'Unexpected response format.' };
      }
    } else if (response.status === 409) {
      return { message: 'You already booked that trip' };
    } else {
      return { message: 'You already booked that trip' };
    }
  } catch (error) {
    return { message: 'Network or server error.' };
  }
};
export const cancelTrip = async (id: string, data: FormData): Promise<void> => {
  const url = `${BASE_URL}api/v1/client-trips/cancel/${id}`;
  return fetchRequest<void>(url, {
    method: 'POST',
    body: data,
  });
};
export const cancelBookReq = async (
  id: string,
  data: FormData,
): Promise<void> => {
  const url = `${BASE_URL}api/v1/client-trips/cancel_book/${id}`;
  return fetchRequest<void>(url, {
    method: 'POST',
    body: data,
  });
};
