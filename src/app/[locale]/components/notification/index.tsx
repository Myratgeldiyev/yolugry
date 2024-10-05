'use client';
import useFcmToken from '@/shared/hooks/useFcmToken';
import { getMessaging, onMessage } from 'firebase/messaging';
import { useEffect } from 'react';
import { app } from '../../../../../firebase';
import toast from 'react-hot-toast';

export const Notification = () => {
  const { fcmToken, notificationPermissionStatus } = useFcmToken();

  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('firebase-messaging-sw.js')
        .then((registration) => {
          console.log(
            'Service Worker registered with scope:',
            registration.scope,
          );
        })
        .catch((err) => {
          console.error('Service Worker registration failed:', err);
        });

      if (notificationPermissionStatus === 'granted') {
        const messaging = getMessaging(app);

        const unsubscribe = onMessage(messaging, (payload) => {
          const { title, body } = payload.notification || {};

          if (title && body) {
            toast(
              (t) => (
                <div>
                  <strong>{title}</strong>
                  <p>{body}</p>
                  <button
                    onClick={() => toast.dismiss(t.id)}
                    className="mt-2 text-blue-500"
                  >
                    Kapat
                  </button>
                </div>
              ),
              {
                duration: 5000,
                style: {
                  border: '1px solid #713200',
                  padding: '16px',
                  color: '#713200',
                },
              },
            );
          } else {
            toast('You have a new notification');
          }
        });

        return () => {
          unsubscribe();
        };
      }
    }
  }, [notificationPermissionStatus, fcmToken]);

  return null;
};
