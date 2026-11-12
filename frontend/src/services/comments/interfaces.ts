export interface ICommentUser {
  id: string;
  first_name: string;
  avatar: string | null;
}

export interface IComment {
  id: string;
  from_user: ICommentUser;
  to_user: ICommentUser;
  verified: boolean;
  rating: number;
  text: string;
  time: string;
}

export interface IReceivedComments {
  count: number;
  next: string | null;
  previous: string | null;
  results: IComment[];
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
