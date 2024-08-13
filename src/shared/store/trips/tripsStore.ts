import { getTrip, searchTrips } from "@/services/trips/api";
import { ITripResponse, ITrips } from "@/services/trips/interfaces";
import { create } from "zustand";

interface TripsState {
  searchTrips: (
    from_city: string,
    to_city: string,
    date: string,
    person_count: string
  ) => Promise<ITrips>;
  getTripById: (id: string) => Promise<ITripResponse>;
}

const useTripsStore = create<TripsState>((set) => ({
  searchTrips: async (
    from_city: string,
    to_city: string,
    date: string,
    person_count: string
  ): Promise<ITrips> => {
    try {
      const result = await searchTrips(from_city, to_city, date, person_count);
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getTripById: async (id: string): Promise<ITripResponse> => {
    try {
      const result = await getTrip(id);
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
}));

export default useTripsStore;
