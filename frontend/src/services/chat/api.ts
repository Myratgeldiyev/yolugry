import { API_V1 } from '@/shared/config/env';
import fetchRequest from '@/shared/api/fetchRequest';
import { IChat, IChatMessage, IMessagePage } from './interfaces';

export const getChats = (): Promise<IChat[]> =>
  fetchRequest<IChat[]>(`${API_V1}/chats`, {}, true);

export const getChat = (id: string): Promise<IChat> =>
  fetchRequest<IChat>(`${API_V1}/chats/${id}`, {}, true);

/** Get or create the chat for a trip (a driver passes the passenger's id). */
export const startChat = (tripId: string, userId?: string): Promise<IChat> =>
  fetchRequest<IChat>(
    `${API_V1}/chats`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trip_id: tripId, user_id: userId ?? null }),
    },
    true,
  );

export const getMessages = (
  id: string,
  before?: number,
): Promise<IMessagePage> =>
  fetchRequest<IMessagePage>(
    `${API_V1}/chats/${id}/messages${before ? `?before=${before}` : ''}`,
    {},
    true,
  );

/** REST fallback while the chat socket is reconnecting. */
export const sendMessage = (id: string, text: string): Promise<IChatMessage> =>
  fetchRequest<IChatMessage>(
    `${API_V1}/chats/${id}/messages`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    },
    true,
  );

export const markChatRead = (id: string): Promise<{ read_id: number }> =>
  fetchRequest<{ read_id: number }>(
    `${API_V1}/chats/${id}/read`,
    { method: 'POST' },
    true,
  );

export const getChatUnreadCount = (): Promise<{ count: number }> =>
  fetchRequest<{ count: number }>(`${API_V1}/chats/unread-count`, {}, true);
