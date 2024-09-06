"use client";
import useFcmToken from "@/shared/hooks/useFcmToken";
import { getMessaging, onMessage } from "firebase/messaging";
import { useEffect } from "react";
import { app } from "../../../../../firebase";
import toast from "react-hot-toast";

export const Notification = () => {
  const { fcmToken, notificationPermissionStatus } = useFcmToken();

  useEffect(() => {
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("firebase-messaging-sw.js")
        .then((registration) => {
          console.log(
            "Service Worker registered with scope:",
            registration.scope
          );
        })
        .catch((err) => {
          console.error("Service Worker registration failed:", err);
        });
      if (notificationPermissionStatus === "granted") {
        const messaging = getMessaging(app);
        const unsubscribe = onMessage(messaging, (payload) =>
          toast(payload.notification?.title || "Yeni Bildirim!")
        );
        return () => {
          unsubscribe();
        };
      }
    }
  }, [notificationPermissionStatus, fcmToken]);

  return null;
};
