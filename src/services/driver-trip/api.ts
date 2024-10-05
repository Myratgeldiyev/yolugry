import fetchRequest from '@/shared/api/fetchRequest';
import { ITripResponse } from '../trips/interfaces';
import { IDriverRequest, IDriverTrips, IMsg } from './interfaces';

const BASE_URL = process.env.NEXT_PUBLIC_BASE_IP;

export const updateTrip = async (
  id: string,
  data: FormData,
): Promise<IDriverTrips> => {
  const url = `${BASE_URL}api/v1/driver-trips/${id}`;
  return fetchRequest<IDriverTrips>(url, {
    method: 'PUT',
    body: data,
  });
};

export const updateTripPartially = async (
  id: string,
  userData: FormData,
): Promise<void> => {
  const url = `${BASE_URL}api/v1/driver-trips/${id}`;
  await fetchRequest<void>(url, {
    method: 'PATCH',

    body: userData,
  });
};
export const deleteTrip = async (id: string): Promise<void> => {
  const url = `${BASE_URL}api/v1/driver-trips/${id}`;
  await fetchRequest<void>(url, {
    method: 'DELETE',
  });
};

export const changeStatus = async (
  id: string,
  userData: FormData,
): Promise<void> => {
  const url = `${BASE_URL}api/v1/driver-trips/${id}/status`;
  await fetchRequest<void>(url, {
    method: 'PATCH',

    body: userData,
  });
};

export const createTrip = async (data: FormData): Promise<IDriverTrips> => {
  const url = `${BASE_URL}api/v1/driver-trips`;
  const response = fetchRequest<IDriverTrips>(url, {
    method: 'POST',
    body: data,
  });
  return response;
};

export const cancelDriverTrip = async (
  id: string,
  data: FormData,
): Promise<IDriverTrips> => {
  const url = `${BASE_URL}api/v1/driver-trips/${id}/status`;
  const response = fetchRequest<IDriverTrips>(url, {
    method: 'POST',
    body: data,
  });
  return response;
};
export const getDriverTrip = async (
  id: string,
  locale: string,
): Promise<ITripResponse> => {
  const url = `${BASE_URL}api/v1/driver-trips/${id}`;
  return fetchRequest<ITripResponse>(url, {}, true, locale);
};
export const deleteDriverTrip = async (id: string): Promise<void> => {
  const url = `${BASE_URL}api/v1/driver-trips/${id}`;
  return fetchRequest<void>(url, {
    method: 'DELETE',
  });
};
export const getDriverTripHistoryById = async (
  id: string,
  locale: string,
): Promise<ITripResponse> => {
  const url = `${BASE_URL}api/v1/driver-trips/history/${id}`;
  return fetchRequest<ITripResponse>(url, {}, true, locale);
};
export const getDriverAllTrips = async (
  locale: string,
): Promise<IDriverTrips[]> => {
  const url = `${BASE_URL}api/v1/driver-trips`;
  return fetchRequest<IDriverTrips[]>(url, {}, true, locale);
};
export const getDriverTripHistory = async (
  locale: string,
): Promise<IDriverTrips[]> => {
  const url = `${BASE_URL}api/v1/driver-trips/history`;
  return fetchRequest<IDriverTrips[]>(url, {}, true, locale);
};
export const getDriverBookReqs = async (
  id: string,
  locale: string,
): Promise<IDriverRequest[]> => {
  const url = `${BASE_URL}api/v1/trips/${id}/book-requests`;
  return fetchRequest<IDriverRequest[]>(url, {}, true, locale);
};
export const allowTrip = async (
  req_id: string,
  trip_id: string,
): Promise<IMsg> => {
  const url = `${BASE_URL}api/v1/trips/${trip_id}/book-requests/${req_id}/accept`;
  return fetchRequest<IMsg>(url, {
    method: 'POST',
  });
};
export const declineTrip = async (
  req_id: string,
  trip_id: string,
): Promise<IMsg> => {
  const url = `${BASE_URL}api/v1/trips/${trip_id}/book-requests/${req_id}/decline`;
  return fetchRequest<IMsg>(url, {
    method: 'POST',
  });
};
