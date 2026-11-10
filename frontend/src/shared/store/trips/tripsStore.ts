import {
  getPopularRoutes,
  getSearchHistory,
  getTrip,
  searchTrips,
} from '@/services/trips/api';
import {
  IAverage,
  IClosesTrip,
  IPopularRoutes,
  ISearchHistory,
  ITripResponse,
  ITrips,
} from '@/services/trips/interfaces';
import { create } from 'zustand';
import { getAvaregePrice, getClosesTrips } from '../../../services/trips/api';

interface TripsState {
  searchTrips: (
    from_city: string,
    to_city: string,
    date: string,
    person_count: string,
    limit?: string,
    page?: string,
    ordering?: string,
    start_time_from?: string,
    start_time_to?: string,
  ) => Promise<ITrips>;
  getAvaregePrice: (from_city: string, to_city: string) => Promise<IAverage>;
  getTripById: (id: string, locale?: string) => Promise<ITripResponse>;
  getSearchHistory: () => Promise<ISearchHistory[]>;
  getPopularRoutes: (locale: string) => Promise<IPopularRoutes[]>;
  getClosesTrips: (
    from_city: string,
    to_city: string,
    person_count: string,
    start_date?: string,
    end_date?: string,
    start_time_to?: string,
    start_time_from?: string,
  ) => Promise<IClosesTrip[]>;
  popularRoutes: IPopularRoutes[];
  clearRoutesCache: () => void;
}
const useTripsStore = create<TripsState>((set) => ({
  popularRoutes: [],
  getClosesTrips: async (
    from_city: string,
    to_city: string,
    person_count: string,
    start_date?: string,
    end_date?: string,
    start_time_to?: string,
    start_time_from?: string,
  ): Promise<IClosesTrip[]> => {
    try {
      const response = await getClosesTrips(
        from_city,
        to_city,
        person_count,
        start_date,
        end_date,
        start_time_to,
        start_time_from,
      );
      return response;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getAvaregePrice: async (
    from_city: string,
    to_city: string,
  ): Promise<IAverage> => {
    try {
      const response = await getAvaregePrice(from_city, to_city);
      return response;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  searchTrips: async (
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
    try {
      const response = await searchTrips(
        from_city,
        to_city,
        date,
        person_count,
        limit,
        page,
        ordering,
        start_time_from,
        start_time_to,
      );
      return response;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  getTripById: async (id: string, locale?: string): Promise<ITripResponse> => {
    try {
      const response = await getTrip(id, locale);
      return response;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  getSearchHistory: async (): Promise<ISearchHistory[]> => {
    try {
      const response = await getSearchHistory();
      return response;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  getPopularRoutes: async (locale: string): Promise<IPopularRoutes[]> => {
    const { popularRoutes } = useTripsStore.getState();

    if (popularRoutes.length > 0) {
      return popularRoutes;
    }

    try {
      const response = await getPopularRoutes(locale);
      set({ popularRoutes: response });
      return response;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },

  clearRoutesCache: () => set({ popularRoutes: [] }),
}));

export default useTripsStore;
