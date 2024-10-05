import {
  IDriverRequest,
  IDriverTrips,
  IMsg,
} from '@/services/driver-trip/interfaces';
import { searchTrips } from '@/services/trips/api';
import { ITripResponse, ITrips } from '@/services/trips/interfaces';
import { create } from 'zustand';
import {
  allowTrip,
  createTrip,
  declineTrip,
  deleteTrip,
  getDriverAllTrips,
  getDriverBookReqs,
  getDriverTrip,
  getDriverTripHistory,
  getDriverTripHistoryById,
  updateTrip,
  updateTripPartially,
} from '../../../services/driver-trip/api';

interface TripsState {
  searchTrips: (
    from_city: string,
    to_city: string,
    date: string,
    person_count: string,
  ) => Promise<ITrips>;
  getDriverTripById: (id: string, locale: string) => Promise<ITripResponse>;
  getDriverTrips: (locale: string) => Promise<IDriverTrips[]>;
  getDriverTripHistory: (locale: string) => Promise<IDriverTrips[]>;
  getDriverTripHistoryById: (
    id: string,
    locale: string,
  ) => Promise<ITripResponse>;
  getDriverBookReqs: (id: string, locale: string) => Promise<IDriverRequest[]>;
  createTrip: (data: FormData) => Promise<IDriverTrips>;
  updateTrip: (id: string, data: FormData) => Promise<IDriverTrips>;
  updateTripPartially: (id: string, data: FormData) => Promise<void>;
  deleteTrip: (id: string) => Promise<void>;
  acceptTrip: (req_id: string, trip_id: string) => Promise<IMsg>;
  declineTrip: (req_id: string, trip_id: string) => Promise<IMsg>;
}

const useDriverStore = create<TripsState>((set) => ({
  searchTrips: async (
    from_city: string,
    to_city: string,
    date: string,
    person_count: string,
  ): Promise<ITrips> => {
    try {
      const result = await searchTrips(from_city, to_city, date, person_count);
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getDriverTripById: async (
    id: string,
    locale: string,
  ): Promise<ITripResponse> => {
    try {
      const result = await getDriverTrip(id, locale);
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getDriverTrips: async (locale: string): Promise<IDriverTrips[]> => {
    try {
      const result = await getDriverAllTrips(locale);
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getDriverTripHistory: async (locale: string): Promise<IDriverTrips[]> => {
    try {
      const result = await getDriverTripHistory(locale);
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getDriverTripHistoryById: async (
    id: string,
    locale: string,
  ): Promise<ITripResponse> => {
    try {
      const result = await getDriverTripHistoryById(id, locale);
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getDriverBookReqs: async (
    id: string,
    locale: string,
  ): Promise<IDriverRequest[]> => {
    try {
      const result = await getDriverBookReqs(id, locale);
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  createTrip: async (data: FormData): Promise<IDriverTrips> => {
    try {
      const response = await createTrip(data);

      return response;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  updateTrip: async (id: string, data: FormData): Promise<IDriverTrips> => {
    try {
      const response = await updateTrip(id, data);

      return response;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  updateTripPartially: async (id: string, data: FormData) => {
    try {
      const response = await updateTripPartially(id, data);

      return response;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  deleteTrip: async (id: string) => {
    try {
      const response = await deleteTrip(id);

      return response;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  acceptTrip: async (req_id: string, trip_id: string): Promise<IMsg> => {
    try {
      const response = await allowTrip(req_id, trip_id);

      return response;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  declineTrip: async (req_id: string, trip_id: string): Promise<IMsg> => {
    try {
      const response = await declineTrip(req_id, trip_id);

      return response;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
}));

export default useDriverStore;
