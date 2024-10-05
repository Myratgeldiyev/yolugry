'use client';
import { notifyDevice } from '@/services/notifications/api';
import { getMessaging, getToken } from 'firebase/messaging';
import { useEffect, useState } from 'react';
import { app } from '../../../firebase';

const useFcmToken = () => {
  const [fcmToken, setToken] = useState('');
  const [notificationPermissionStatus, setNotificationPermissionStatus] =
    useState('');

  useEffect(() => {
    const retrieveToken = async () => {
      try {
        if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
          const messaging = getMessaging(app);

          const permission = await Notification.requestPermission();
          setNotificationPermissionStatus(permission);

          if (permission === 'granted') {
            const currentToken = await getToken(messaging, {
              vapidKey:
                'BGBBOzBvr-gmNM5dPF6u4aBZmQzyd2MiftHk278Fn-acTF0XcJFdAh3HzzgJHEuN4dYEciwx8tfkvllea8XV-u8',
            });
            if (currentToken) {
              setToken(currentToken);
              const data = new FormData();
              data.append('name', 'name');
              data.append('registration_id', currentToken);
              data.append('device_id', currentToken);
              data.append('active', 'true');
              data.append('type', 'web');
              notifyDevice(data);
            } else {
              console.log(
                'No registration token available. Request permission to generate one.',
              );
            }
          }
        }
      } catch (error) {
        console.log('Error retrieving token:', error);
      }
    };

    retrieveToken();
  }, []);

  return { fcmToken, notificationPermissionStatus };
};

export default useFcmToken;
