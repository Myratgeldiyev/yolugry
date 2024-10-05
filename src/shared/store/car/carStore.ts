// stores/carStore.ts
import {
  createCar,
  createCarPhoto,
  deleteCar,
  getCarBrand,
  getCarModel,
  getCarPhotos,
  searchCarBrand,
  searchCarModels,
  updateCar,
  updateCarPartially,
} from '@/services/car/api';
import {
  ICarBrand,
  ICarModel,
  ICarPhoto,
  ICarPhotos,
  ICarResponse,
} from '@/services/car/interfaces';
import { create } from 'zustand';

interface CarState {
  brands: ICarBrand[];
  models: ICarModel[];
  photos: ICarPhotos[];
  error: string | null;
  setBrands: (brands: ICarBrand[]) => void;
  setModels: (models: ICarModel[]) => void;
  setPhotos: (photos: ICarPhotos[]) => void;
  setError: (error: string | null) => void;
  getCarBrands: () => Promise<ICarBrand[]>;
  searchBrands: (brand: string) => Promise<ICarBrand[]>;
  getCarModels: (brandId: string) => Promise<ICarModel[]>;
  searchModels: (brandId: string, search: string) => Promise<ICarModel[]>;
  addCar: (data: FormData) => Promise<ICarResponse>;
  updateCar: (data: FormData) => Promise<ICarResponse>;
  updateCarPartially: (data: FormData) => Promise<ICarResponse>;
  addCarPhoto: (data: FormData) => Promise<ICarPhoto>;
  removeCar: () => Promise<void>;
  getCarPhotos: (id: string) => Promise<void>;
}

const useCarStore = create<CarState>((set) => ({
  brands: [],
  models: [],
  photos: [],
  error: null,
  setBrands: (brands) => set({ brands }),
  setModels: (models) => set({ models }),
  setPhotos: (photos) => set({ photos }),
  setError: (error) => set({ error }),

  getCarBrands: async (): Promise<ICarBrand[]> => {
    try {
      const brands = await getCarBrand();
      set({ brands, error: null });
      return brands;
    } catch (error) {
      set({ error: 'Error fetching car brands' });
      throw error;
    }
  },

  searchBrands: async (brand: string): Promise<ICarBrand[]> => {
    try {
      const brands = await searchCarBrand(brand);
      set({ brands, error: null });
      return brands;
    } catch (error) {
      set({ error: 'Error searching car brands' });
      throw error;
    }
  },

  getCarModels: async (brandId: string): Promise<ICarModel[]> => {
    try {
      const models = await getCarModel(brandId);
      set({ models, error: null });
      return models;
    } catch (error) {
      set({ error: 'Error fetching car models' });
      throw error;
    }
  },

  searchModels: async (
    brandId: string,
    search: string,
  ): Promise<ICarModel[]> => {
    try {
      const models = await searchCarModels(brandId, search);
      set({ models, error: null });
      return models;
    } catch (error) {
      set({ error: 'Error searching car models' });
      throw error;
    }
  },
  addCar: async (data: FormData): Promise<ICarResponse> => {
    try {
      const response = await createCar(data);
      set({ error: undefined });
      return response;
    } catch (error) {
      set({ error: 'Error creating car' });
      throw error;
    }
  },
  updateCar: async (data: FormData): Promise<ICarResponse> => {
    try {
      const response = await updateCar(data);
      set({ error: undefined });
      return response;
    } catch (error) {
      set({ error: 'Error creating car' });
      throw error;
    }
  },
  updateCarPartially: async (data: FormData): Promise<ICarResponse> => {
    try {
      const response = await updateCarPartially(data);
      set({ error: undefined });
      return response;
    } catch (error) {
      set({ error: 'Error creating car' });
      throw error;
    }
  },
  addCarPhoto: async (data: FormData) => {
    try {
      const photo = await createCarPhoto(data);
      set({ error: null });
      return photo;
    } catch (error) {
      set({ error: 'Error creating car photo' });
      throw error;
    }
  },

  removeCar: async () => {
    try {
      await deleteCar();
      set({ error: null });
    } catch (error) {
      set({ error: 'Error deleting car' });
      throw error;
    }
  },

  getCarPhotos: async () => {
    try {
      const photos = await getCarPhotos();
      set({ photos, error: null });
    } catch (error) {
      set({ error: 'Error fetching car photos' });
    }
  },
}));

export default useCarStore;
