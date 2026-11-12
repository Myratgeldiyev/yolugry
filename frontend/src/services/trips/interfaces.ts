/** The current user's booking on a trip (null when none). */
export interface IMyBooking {
  id: number;
  status:
    'pending' | 'accepted' | 'declined' | 'withdrawn' | 'canceled' | 'expired';
  person_count: number;
}

export interface ITrips {
  count: number;
  next: number;
  previous: number;
  results: [
    {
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
        level: string;
        avatar: string;
        about: string;
        created_at: string;
        received_comments: [];
        completed_trips: number;
        passport_verified: boolean;
        driver_license_verified: boolean;
        verified: boolean;
        is_premium?: boolean;
      };
      car: {
        id: 1;
        brand: string;
        model: string;
        year: number;
        number: string;
        thumbnail: string;
      };
      is_client: boolean;
      is_driver: boolean;
      my_booking: IMyBooking | null;
      status: string;
      date: string;
      start_time: string;
      end_time: string;
      instant_booking: boolean;
      price: number;
      max_passengers: number;
      free_seats: number;
    },
  ];
}
export interface ITripResponse {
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
    level: string;
    avatar: string;
    about: string;
    created_at: string;
    received_comments: [];
    completed_trips: number;
    passport_verified: boolean;
    driver_license_verified: boolean;
    verified: boolean;
    is_premium?: boolean;
  };
  car: {
    id: string;
    model: {
      id: string;
      brand: {
        id: string;
        icon: string;
        name: string;
      };
      name: string;
    };
    photos: string;
    seats: string;
    year: string;
    number: boolean;
  };

  is_client: boolean;
  is_driver: boolean;
  my_booking: IMyBooking | null;
  book_requests: [];
  passengers: [
    {
      id: string;
      user: {
        phone: string;
        id: string;
        first_name: string;
        level: string;
        avatar: string;
        about: string;
        created_at: string;
        received_comments: [];
        completed_trips_as_driver: string;
        completed_trips_as_passenger: string;
        passport_verified: boolean;
        driver_license_verified: boolean;
        verified: boolean;
        is_premium?: boolean;
        is_online: boolean;
        last_seen: string;
        person_count: string;
      };
    },
  ];

  status: string;
  date: string;
  start_time: string;
  end_time: string;
  instant_booking: boolean;
  price: number;
  max_passengers: number;
  free_seats: number;
}

export interface IBookTrip {
  message: string;
}

export interface ISearchHistory {
  id: string;
  from_city: {
    id: string;
    region: {
      id: string;
      name: string;
    };
    name: string;
  };
  to_city: {
    id: string;
    region: {
      id: string;
      name: string;
    };
    name: string;
  };
  date: string;
  person_count: string;
  created_at: string;
}
export interface IPopularRoutes {
  from_city: {
    id: string;
    region: {
      id: string;
      name: string;
    };
    name: string;
  };
  to_city: {
    id: string;
    region: {
      id: string;
      name: string;
    };
    name: string;
  };
  trip_count: string;
}
export interface IClosesTrip {
  date: string;
  exists: boolean;
}

export interface IAverage {
  average_value: string;
}
