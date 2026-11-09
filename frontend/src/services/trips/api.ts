import fetchRequest from '@/shared/api/fetchRequest';
import {
  IAverage,
  IClosesTrip,
  IPopularRoutes,
  ISearchHistory,
  ITripResponse,
  ITrips,
} from './interfaces';

const BASE_URL = process.env.NEXT_PUBLIC_BASE_IP;

export const searchTrips = async (
  from_city: string,
  to_city: string,
  date: string,
  person_count: string,
  limit?: string,
  page?: string,
  ordering?: string,
  start_time_from?: string,
  start_time_to?: string,
): Promise<ITrips> => {
  const url = `${BASE_URL}api/v1/trips?ordering=${ordering}&page=${page}&page_size=${limit}&from_city=${from_city}&to_city=${to_city}&date=${date}&person_count=${person_count}&start_time_from=${start_time_from}&start_time_to=${start_time_to}`;
  return fetchRequest<ITrips>(url, {});
};
export const getTrip = async (id: string): Promise<ITripResponse> => {
  const url = `${BASE_URL}api/v1/trips/${id}`;
  return fetchRequest<ITripResponse>(url, {});
};
export const getClosesTrips = async (
  from_city: string,
  to_city: string,
  person_count: string,
  start_date?: string,
  end_date?: string,
  start_time_to?: string,
  start_time_from?: string,
): Promise<IClosesTrip[]> => {
  const url = `${BASE_URL}api/v1/trips/availability?from_city=${from_city}&to_city=${to_city}&start_date=${start_date}&end_date=${end_date}&person_count=${person_count}&start_time_from=${start_time_from}&start_time_to=${start_time_to}' `;
  return fetchRequest<IClosesTrip[]>(url, {});
};

export const getSearchHistory = async (): Promise<ISearchHistory[]> => {
  const url = `${BASE_URL}api/v1/trips/search-history`;
  return fetchRequest<ISearchHistory[]>(url, {});
};
export const getAvaregePrice = async (
  from_city: string,
  to_city: string,
): Promise<IAverage> => {
  const url = `${BASE_URL}api/v1/trips/saving/${from_city}/${to_city}/`;
  return fetchRequest<IAverage>(url, {});
};

export const getPopularRoutes = async (
  locale: string,
): Promise<IPopularRoutes[]> => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_IP}api/v1/popular-routes`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept-Language': locale,
        },
      },
    );
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
    const data: IPopularRoutes[] = await response.json();
    return data;
  } catch (error) {
    throw error;
  }
};
