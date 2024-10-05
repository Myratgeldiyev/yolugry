import { IBookReq } from '@/services/client-trip/interfaces';
import { ITripResponse } from '@/services/trips/interfaces';
import { create } from 'zustand';
import {
  bookTheTrip,
  cancelBookReq,
  cancelTrip,
  getClientTripById,
  getClientTripHistory,
  getClientTripHistoryById,
  getClientTrips,
} from '../../../services/client-trip/api';
import { IDriverTrips } from '@/services/driver-trip/interfaces';

interface ClientTripsState {
  getClientsTrips: () => Promise<IDriverTrips[]>;
  getClientsTripHistory: () => Promise<IDriverTrips[]>;
  getClientTripById: (id: string) => Promise<ITripResponse>;
  getClientTripHistoryById: (id: string) => Promise<ITripResponse>;
  bookTheTrip: (
    id: string,
    data: FormData,
    accessToken: string,
  ) => Promise<IBookReq>;
  cancelTrip: (id: string, data: FormData) => Promise<void>;
  cancelBookReq: (id: string, data: FormData) => Promise<void>;
  error?: string;
}

const useClientTripStore = create<ClientTripsState>((set) => ({
  getClientsTrips: async (): Promise<IDriverTrips[]> => {
    try {
      const result = await getClientTrips();
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getClientsTripHistory: async (): Promise<IDriverTrips[]> => {
    try {
      const result = await getClientTripHistory();
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getClientTripById: async (id: string): Promise<ITripResponse> => {
    try {
      const result = await getClientTripById(id);
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  getClientTripHistoryById: async (id: string): Promise<ITripResponse> => {
    try {
      const result = await getClientTripHistoryById(id);
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  bookTheTrip: async (
    id: string,
    data: FormData,
    accessToken: string,
  ): Promise<IBookReq> => {
    try {
      const result = await bookTheTrip(id, data, accessToken);
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  cancelTrip: async (id: string, data: FormData): Promise<void> => {
    try {
      const result = await cancelTrip(id, data);
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
  cancelBookReq: async (id: string, data: FormData): Promise<void> => {
    try {
      const result = await cancelBookReq(id, data);
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  },
}));

export default useClientTripStore;
