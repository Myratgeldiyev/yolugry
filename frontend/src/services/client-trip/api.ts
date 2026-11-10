import { API_V1 } from '@/shared/config/env';
import fetchRequest from '@/shared/api/fetchRequest';
import { ITripResponse } from '../trips/interfaces';
import { IBookReq } from './interfaces';
import { IDriverTrips } from '../driver-trip/interfaces';

export const getClientTrips = async (): Promise<IDriverTrips[]> => {
  const url = `${API_V1}/client-trips`;
  return fetchRequest<IDriverTrips[]>(url, {});
};
export const getClientTripHistory = async (): Promise<IDriverTrips[]> => {
  const url = `${API_V1}/client-trips/history`;
  return fetchRequest<IDriverTrips[]>(url, {});
};
export const getClientTripById = async (id: string): Promise<ITripResponse> => {
  const url = `${API_V1}/client-trips/${id}`;
  return fetchRequest<ITripResponse>(url, {});
};
export const getClientTripHistoryById = async (
  id: string,
): Promise<ITripResponse> => {
  const url = `${API_V1}/client-trips/history/${id}`;
  return fetchRequest<ITripResponse>(url, {});
};
/** Book seats; throws {status, message} with the API's (translated) reason. */
export const bookTheTrip = async (
  id: string,
  data: FormData,
  locale?: string,
): Promise<{ message: string; status: string }> =>
  fetchRequest(
    `${API_V1}/client-trips/book/${id}`,
    { method: 'POST', body: data },
    true,
    locale,
  );
export const cancelTrip = async (id: string, data: FormData): Promise<void> => {
  const url = `${API_V1}/client-trips/cancel/${id}`;
  return fetchRequest<void>(url, {
    method: 'POST',
    body: data,
  });
};
export const cancelBookReq = async (
  id: string,
  data: FormData,
): Promise<void> => {
  const url = `${API_V1}/client-trips/cancel_book/${id}`;
  return fetchRequest<void>(url, {
    method: 'POST',
    body: data,
  });
};
