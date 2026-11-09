export interface ICarResponse {
  model_id: number;
  brand_id: number;
  year: number;
  number: number;
  seats: number;
  id: number;
}
export interface ICarBrand {
  id: number;
  name: string;
  icon: string;
}

export interface ICarModel {
  id: number;
  brand: number;
  name: string;
}
export interface ICarPhotos {
  id: string;
  url: string;
  verified: string;
}

export interface ICarPhoto {
  photo: string;
}
