"use client";
import useFcmToken from "@/shared/hooks/useFcmToken";
import { getMessaging, onMessage } from "firebase/messaging";
import { useEffect } from "react";
import { app } from "../../../../firebase";

export default function Notification() {
  const { fcmToken, notificationPermissionStatus } = useFcmToken();

  useEffect(() => {
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      if (notificationPermissionStatus === "granted") {
        const messaging = getMessaging(app);
        const unsubscribe = onMessage(messaging, (payload) =>
          console.log("Foreground push notification received:", payload)
        );
        return () => {
          unsubscribe();
        };
      }
    }
  }, [notificationPermissionStatus, fcmToken]);

  return null;
}
