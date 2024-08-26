export interface NotificationPayload {
  notification: {
    title: string;
    body: string;
    icon?: string;
    click_action?: string;
  };
  data?: {
    [key: string]: string;
  };
}

export interface MessagePayload {
  notification?: {
    title: string;
    body: string;
    icon?: string;
  };
  data?: {
    [key: string]: string;
  };
}

// firebase.ts

import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyDLh74axKBrA3dgG7vDPh4hnSA2AZeXOIs",
  authDomain: "yolugry-2844a.firebaseapp.com",
  projectId: "yolugry-2844a",
  storageBucket: "yolugry-2844a.appspot.com",
  messagingSenderId: "65151810726",
  appId: "1:65151810726:web:7d4baa0c38d46a96d28867",
};

// Firebase'i başlat
const app = initializeApp(firebaseConfig);

// Firebase mesajlaşmayı başlat
const messaging = getMessaging(app);

export const requestForToken = () => {
  return getToken(messaging, { vapidKey: "YOUR_PUBLIC_VAPID_KEY" })
    .then((currentToken) => {
      if (currentToken) {
        console.log("Current token for client: ", currentToken);
      } else {
        console.log(
          "No registration token available. Request permission to generate one."
        );
      }
    })
    .catch((err) => {
      console.log("An error occurred while retrieving token. ", err);
    });
};

export const onMessageListener = () =>
  new Promise<NotificationPayload>((resolve) => {
    onMessage(messaging, (payload) => {
      resolve(payload as NotificationPayload); // Tür dönüşümü yapın
    });
  });
