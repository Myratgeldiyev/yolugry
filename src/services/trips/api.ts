import fetchRequest from "@/shared/api/fetchRequest";
import {
  IPopularRoutes,
  ISearchHistory,
  ITripResponse,
  ITrips,
} from "./interfaces";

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
  start_time_to?: string
): Promise<ITrips> => {
  const url = `${BASE_URL}api/v1/trips?ordering=${ordering}&page=${page}&page_size=${limit}&from_city=${from_city}&to_city=${to_city}&date=${date}&person_count=${person_count}&start_time_from=${start_time_from}&start_time_to=${start_time_to}`;
  return fetchRequest<ITrips>(url, {});
};
export const getTrip = async (id: string): Promise<ITripResponse> => {
  const url = `${BASE_URL}api/v1/trips/${id}`;
  return fetchRequest<ITripResponse>(url, {});
};
export const getSearchHistory = async (): Promise<ISearchHistory[]> => {
  const url = `${BASE_URL}api/v1/trips/search-history`;
  return fetchRequest<ISearchHistory[]>(url, {});
};
export const getPopularRoutes = async (): Promise<IPopularRoutes[]> => {
  const url = `${BASE_URL}api/v1/popular-routes`;
  return fetchRequest<IPopularRoutes[]>(url, {});
};
