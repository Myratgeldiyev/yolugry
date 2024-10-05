import { notifyDevice } from '@/services/notifications/api';
import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: 'AIzaSyAM9SmzBZ6EnYf9242bONTpQUaIe5B3kLQ',
  authDomain: 'yolugry-aefa6.firebaseapp.com',
  projectId: 'yolugry-aefa6',
  storageBucket: 'yolugry-aefa6.appspot.com',
  messagingSenderId: '720308995696',
  appId: '1:720308995696:web:b4b5a8b87a22951e2816b5',
  measurementId: 'G-6HFL3T4FXK',
};

export const app = initializeApp(firebaseConfig);
let messaging;
if (typeof window !== 'undefined') {
  messaging = getMessaging(app);
}
export const generateToken = async () => {
  try {
    const permission = await Notification.requestPermission();
    console.log('Notification permission:', permission);
    if (permission === 'granted') {
      const token = await getToken(messaging, {
        vapidKey:
          'BGBBOzBvr-gmNM5dPF6u4aBZmQzyd2MiftHk278Fn-acTF0XcJFdAh3HzzgJHEuN4dYEciwx8tfkvllea8XV-u8',
      });
      if (token) {
        const data = new FormData();
        data.append('name', 'name');
        data.append('registration_id', token);
        data.append('device_id', '1');
        data.append('active', 'true');
        data.append('type', 'web');
        notifyDevice(data);
      } else {
        console.log(
          'No registration token available. Request permission to generate one.',
        );
      }
    } else {
      console.log('Notification permission denied.');
    }
  } catch (error) {
    console.error('Error getting token:', error);
  }
};

export const onMessageListener = () =>
  new Promise((resolve) => {
    if (typeof window !== 'undefined' && typeof navigator !== 'undefined') {
      onMessage(messaging, (payload) => {
        resolve(payload);
      });
    }
  });
