'use client';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { getAccessToken } from '../cookies/token';
import toast from 'react-hot-toast';
import { INotifications } from '@/services/notifications/interfaces';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { notificationsSocketUrl } from '@/shared/config/env';

interface Notification {
  id: string;
  trip_id: string | null;
  time: string;
  message: string;
  book_request: string | null;
  subscription: string | null;
  passenger: string | null;
  message_type: string;
  read: boolean;
}

export interface IWebSocket {
  action: string;
  page: number;
  page_size: number;
  total_items: number;
  total_pages: number;
  notifications: Notification[];
}

interface WebSocketContextType {
  message: INotifications | null;
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(
  undefined,
);

interface WebSocketProviderProps {
  children: React.ReactNode;
}

export const WebSocketProvider: React.FC<WebSocketProviderProps> = ({
  children,
}) => {
  const token = getAccessToken();
  const [message, setMessage] = useState<INotifications | null>(null);

  useEffect(() => {
    if (!token) {
      console.error('Access token expired');
      return;
    }

    const socket = new WebSocket(
      notificationsSocketUrl(token),
    );

    socket.addEventListener('open', () => {
      console.log('WebSocket connected');
      socket.send(JSON.stringify({ action: 'new_notification' }));
    });

    socket.addEventListener('message', (event: MessageEvent) => {
      try {
        const parsedData: INotifications = JSON.parse(event.data);
        if (parsedData.message) {
          toast.custom(<CustomToast message={parsedData} />);

          setMessage(parsedData);
        }
      } catch (error) {
        console.error('Message parsing error:', error);
      }
    });

    socket.addEventListener('error', (error: Event) => {
      console.error('WebSocket error:', error);
    });

    socket.addEventListener('close', () => {
      console.log('WebSocket connection closed');
    });

    return () => {
      socket.close();
      console.log('WebSocket connection cleared');
    };
  }, [token]);

  return (
    <WebSocketContext.Provider value={{ message }}>
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
};

interface P {
  message: INotifications;
}

export const CustomToast = ({ message }: P) => {
  const locale = useLocale();
  return (
    <Link
      href={`/${locale}/user/notifications`}
      className={`max-w-md w-full bg-white shadow-lg h-[150px] border rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5 animate-enter`}
    >
      <div className="flex-1 w-0 p-4">
        <div className="flex items-start">
          <div className="ml-3 flex-1">
            <p className="mt-1 text-sm text-gray-500">{message.message}</p>
          </div>
        </div>
      </div>
    </Link>
  );
};
