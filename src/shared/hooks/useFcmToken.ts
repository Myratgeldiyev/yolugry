"use client";
import { useEffect, useState } from "react";
import { getMessaging, getToken } from "firebase/messaging";
import { app } from "../../../firebase";
import { notifyDevice } from "@/services/notifications/api";

const useFcmToken = () => {
  const [fcmToken, setToken] = useState("");
  const [notificationPermissionStatus, setNotificationPermissionStatus] =
    useState("");

  useEffect(() => {
    const retrieveToken = async () => {
      try {
        if (typeof window !== "undefined" && "serviceWorker" in navigator) {
          const messaging = getMessaging(app);

          const permission = await Notification.requestPermission();
          setNotificationPermissionStatus(permission);

          if (permission === "granted") {
            const currentToken = await getToken(messaging, {
              vapidKey:
                "BCXSN0GyzwcXmtc6TDCyjC4xUCLHPu8DQAYg-M9hajksjbyL7tfjNW2cAWwCsT5cVSBS5yn4BHFj5rNvOOQ5lcE",
            });
            if (currentToken) {
              setToken(currentToken);
              const data = new FormData();
              data.append("name", "name");
              data.append("registration_id", currentToken);
              data.append("device_id", currentToken);
              data.append("active", "true");
              data.append("type", "web");
              notifyDevice(data);
            } else {
              console.log(
                "No registration token available. Request permission to generate one."
              );
            }
          }
        }
      } catch (error) {
        console.log("Error retrieving token:", error);
      }
    };

    retrieveToken();
  }, []);

  return { fcmToken, notificationPermissionStatus };
};

export default useFcmToken;
