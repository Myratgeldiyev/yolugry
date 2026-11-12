import { IComment } from '@/services/comments/interfaces';

export interface IUserProfile {
  id: string;
  level: string;
  phone: string;
  first_name: string;
  last_name: string;
  birth_date: string;
  avatar: string;
  avatar_verified: boolean;
  about: string;
  about_verified: boolean;
  passport_verified: boolean;
  /** none | pending | verified | rejected */
  driver_license_status: DocumentStatus;
  driver_license_reject_reason: string;
  passport_status: DocumentStatus;
  passport_reject_reason: string;
  is_premium: boolean;
  driver_license_front: string;
  driver_license_back: string;
  driver_license_selfie: string;
  verified: boolean;
  completed_trips_as_driver: string;
  completed_trips_as_passenger: string;
  received_comments: IComment[];
  rating: number | null;
  rating_count: number;
  created_at: string;
}

export interface IShowUser {
  id: string;
  first_name: string;
  level: string;
  avatar: string;
  about: string;
  created_at: string;
  age: string;
  received_comments: IComment[];
  rating: number | null;
  rating_count: number;
  completed_trips: number;
  passport_verified: boolean;
  driver_license_verified: boolean;
  verified: boolean;
  is_premium: boolean;
}

export type DocumentStatus = 'none' | 'pending' | 'verified' | 'rejected';

export interface IUserCars {
  brand: string;
  id: number;
  model: string;
  number: string;
  seats: number;
  year: string;
}
export interface IUserCarResponse {
  id: string;
  model: {
    id: string;
    brand: {
      id: string;
      name: string;
      icon: string;
    };
    name: string;
  };
  photos: [
    {
      id: string;
      url: string;
      verified: boolean;
    },
  ];

  seats: string;
  year: string;
  number: string;
  is_active: boolean;
}
/** What a document upload returns; the photos themselves stay private. */
export interface IDocumentStatus {
  kind: 'passport' | 'driver_license';
  status: DocumentStatus;
  created_at: string;
}
export type IVerifyPassport = IDocumentStatus;
export type IVerifyLicence = IDocumentStatus;
