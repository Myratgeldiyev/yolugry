export interface iNotifyDev {
  id: string;
  name: string;
  registration_id: string;
  device_id: string;
  active: boolean;
  date_created: string;
  type: string;
}
export interface INotifications {
  id: string;
  trip_id: string;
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
  time: string;
  message: string;
  book_request?: {
    id: number;
    user: {
      id: string;
      first_name: string;
      last_name: string;
      avatar: string | null;
      age: number;
      verified: boolean;
    };
    created_at: string;
    modified_at: string;
    person_count: number;
    expire_date: string;
    active: boolean;
  } | null;
  subscription?: {
    id: number;
    plan: {
      id: number;
      name: string;
      description: string;
      discount: {
        id: number;
        description: string;
        start_date: string;
        end_date: string;
        percent: string;
      };
      duration: string;
      status: string;
      plan_id: string;
      subscription_type: string;
      price: string;
    };
    start_date: string;
    end_date: string;
    is_active: boolean;
  } | null;
  passenger?: {
    id: number;
    user: {
      id: string;
      first_name: string;
      last_name: string;
      avatar: string | null; // avatar null olabilir
      age: number;
      verified: boolean;
    };
    person_count: number;
  } | null;
  message_type: string;
  read: boolean;
}
