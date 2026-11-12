export interface IChatUser {
  id: string;
  first_name: string;
  avatar: string | null;
  is_online: boolean;
  last_seen: string | null;
}

export interface IChatMessage {
  id: number;
  sender_id: number;
  text: string;
  created_at: string;
}

export interface IChat {
  id: number;
  trip: {
    id: number;
    from_city: string;
    to_city: string;
    date: string;
    start_time: string;
    status: string;
  };
  /** The current user's side of the chat. */
  role: 'driver' | 'passenger';
  other_user: IChatUser;
  last_message: IChatMessage | null;
  unread_count: number;
  /** Messages up to this id were seen by the other side. */
  other_read_id: number;
  updated_at: string;
}

export interface IMessagePage {
  /** Oldest first. */
  results: IChatMessage[];
  has_more: boolean;
}

/** What ws/chat/{id} sends. */
export type ChatEvent =
  | { type: 'message'; message: IChatMessage }
  | { type: 'sent'; client_id: string; message: IChatMessage }
  | { type: 'typing'; user_id: number }
  | { type: 'read'; user_id: number; read_id: number }
  | { type: 'presence'; user_id: number; is_online: boolean }
  | { type: 'error'; client_id: string | null; message: string };
