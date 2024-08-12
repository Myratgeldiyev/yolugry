import fetchRequest from "@/shared/api/fetchRequest";
import {
  ICarBrand,
  ICarModel,
  ICarPhoto,
  ICarPhotos,
  ICarResponse,
} from "./interfaces";

export const getCarBrand = async (): Promise<ICarBrand[]> => {
  return await fetchRequest<ICarBrand[]>(
    `${process.env.NEXT_PUBLIC_BASE_IP}api/v1/cars/brands`
  );
};

export const searchCarBrand = async (brand: string): Promise<ICarBrand[]> => {
  return await fetchRequest<ICarBrand[]>(
    `${process.env.NEXT_PUBLIC_BASE_IP}api/v1/cars/brands?search=${brand}`
  );
};

export const getCarModel = async (brand_id: string): Promise<ICarModel[]> => {
  return await fetchRequest<ICarModel[]>(
    `${process.env.NEXT_PUBLIC_BASE_IP}api/v1/cars/models?brand=${brand_id}`
  );
};

export const searchCarModels = async (
  brand_id: string,
  search: string
): Promise<ICarModel[]> => {
  return await fetchRequest<ICarModel[]>(
    `${process.env.NEXT_PUBLIC_BASE_IP}api/v1/cars/models?brand=${brand_id}&search=${search}`
  );
};

export const createCar = async (data: FormData): Promise<ICarResponse> => {
  const url = `${process.env.NEXT_PUBLIC_BASE_IP}api/v1/user/car/create`;
  return fetchRequest<ICarResponse>(url, {
    method: "POST",
    body: data,
  });
};
export const updateCar = async (data: FormData): Promise<ICarResponse> => {
  const url = `${process.env.NEXT_PUBLIC_BASE_IP}api/v1/user/car`;
  return fetchRequest<ICarResponse>(url, {
    method: "POST",
    body: data,
  });
};
export const updateCarPartially = async (
  data: FormData
): Promise<ICarResponse> => {
  const url = `${process.env.NEXT_PUBLIC_BASE_IP}api/v1/user/car`;
  return fetchRequest<ICarResponse>(url, {
    method: "PATCH",
    body: data,
  });
};

export const createCarPhoto = async (data: FormData): Promise<ICarPhoto> => {
  return await fetchRequest<ICarPhoto>(
    `${process.env.NEXT_PUBLIC_BASE_IP}api/v1/user/car/photos`,

    {
      method: "POST",
      body: data,
    }
  );
};

export const deleteCar = async (): Promise<void> => {
  await fetchRequest<void>(
    `${process.env.NEXT_PUBLIC_BASE_IP}api/v1/user/car`,
    {
      method: "DELETE",
    }
  );
};

export const getCarPhotos = async (): Promise<ICarPhotos[]> => {
  return await fetchRequest<ICarPhotos[]>(
    `${process.env.NEXT_PUBLIC_BASE_IP}api/v1/user/car/photos`
  );
};
