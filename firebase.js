import { notifyDevice } from "@/services/notifications/api";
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

export const app = initializeApp(firebaseConfig);
let messaging;
if (typeof window !== "undefined") {
  messaging = getMessaging(app);
}

export const generateToken = async () => {
  try {
    const permission = await Notification.requestPermission();
    console.log("Notification permission:", permission);
    if (permission === "granted") {
      const token = await getToken(messaging, {
        vapidKey:
          "BCXSN0GyzwcXmtc6TDCyjC4xUCLHPu8DQAYg-M9hajksjbyL7tfjNW2cAWwCsT5cVSBS5yn4BHFj5rNvOOQ5lcE",
      });
      if (token) {
        const data = new FormData();
        data.append("name", "name");
        data.append("registration_id", token);
        data.append("device_id", "1");
        data.append("active", "true");
        data.append("type", "web");
        notifyDevice(data);
      } else {
        console.log(
          "No registration token available. Request permission to generate one."
        );
      }
    } else {
      console.log("Notification permission denied.");
    }
  } catch (error) {
    console.error("Error getting token:", error);
  }
};

export const onMessageListener = () =>
  new Promise((resolve) => {
    if (typeof window !== "undefined" && typeof navigator !== "undefined") {
      onMessage(messaging, (payload) => {
        resolve(payload);
      });
    }
  });
