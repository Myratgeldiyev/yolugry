import {
  getPopularRoutes,
  getSearchHistory,
  getTrip,
  searchTrips,
} from '@/services/trips/api';
import {
  IPopularRoutes,
  ISearchHistory,
  ITripResponse,
  ITrips,
} from '@/services/trips/interfaces';
import { create } from 'zustand';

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
  getTripById: (id: string) => Promise<ITripResponse>;
  getSearchHistory: () => Promise<ISearchHistory[]>;
  getPopularRoutes: (locale: string) => Promise<IPopularRoutes[]>;
  popularRoutes: IPopularRoutes[];
}
const useTripsStore = create<TripsState>((set) => ({
  popularRoutes: [],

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

  getTripById: async (id: string): Promise<ITripResponse> => {
    try {
      const response = await getTrip(id);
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
