export interface IReceivedComments {
  count: string;
  next: string;
  previous: string;
  results: Array<{
    id: string;
    from_user: {
      id: string;
      first_name: string;
      avatar: string;
    };
    to_user: {
      id: string;
      first_name: string;
      avatar: string;
    };
    verified: boolean;
    rating: number;
    text: string;
    time: string;
  }>;
}

export interface ISentComments {
  verified: boolean;
  from_user: {
    id: string;
    avatar: string;
    first_name: string;
  };
  to_user: {
    id: string;
    avatar: string;
    first_name: string;
  };
  rating: number;
  text: string;
  time: string;
}
export interface ICreateComment {
  id: string;
  to_user_id: string;
  rating: string;
  text: string;
  time: string;
}
export interface IFeedback {
  phone: string;
  text: string;
}
