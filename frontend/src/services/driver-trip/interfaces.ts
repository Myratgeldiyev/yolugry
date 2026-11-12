export interface IDriverTrips {
  id: number;
  from_city: {
    id: number;
    region: {
      id: number;
      name: string;
    };
    name: string;
  };
  to_city: {
    id: number;
    region: {
      id: number;
      name: string;
    };
    name: string;
  };
  driver: {
    id: string;
    first_name: string;
    phone: string;
    level: string;
    completed_trips: number;
    avatar: string;
    age: number;
    verified: boolean;
    is_premium?: boolean;
  };
  car: {
    id: number;
    brand: string;
    model: string;
    year: number;
    number: string;
    thumbnail: string;
  };
  is_client: string;
  is_driver: string;
  book_requests: [];
  passengers: [];
  status: string;
  date: string;
  start_time: string;
  end_time: string;
  instant_booking: string;
  price: number;
  max_passengers: number;
  free_seats: number;
}

export interface IDriverRequest {
  id: string;
  user: {
    phone: string;
    id: string;
    first_name: string;
    level: string;
    avatar: string;
    about: string;
    created_at: string;
    age: string;
    received_comments: string;
    completed_trips: string;
    passport_verified: boolean;
    driver_license_verified: boolean;
    verified: boolean;
    is_premium?: boolean;
  };
  person_count: number;
  message: string;
  status: string;
  expire_date: string;
  active: boolean;
}

export interface IMsg {
  message: string;
}
