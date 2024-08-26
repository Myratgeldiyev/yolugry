"use client";

import React, { useEffect, useState } from "react";
import { onMessageListener, requestForToken } from "../../../../firebase";

export const Chat = () => {
  const [notification, setNotification] = useState<{
    title: string;
    body: string;
  } | null>(null);

  useEffect(() => {
    requestForToken();

    onMessageListener()
      .then((payload) => {
        console.log("Gelen mesaj: ", payload);
        setNotification({
          title: payload.notification.title,
          body: payload.notification.body,
        });
      })
      .catch((err) => console.log("Bildirim alma hatası: ", err));
  }, []);

  return (
    <div>
      <h1>Firebase Cloud Messaging ile Bildirimler</h1>
      {notification && (
        <div>
          <h2>Bildirim Başlığı: {notification.title}</h2>
          <p>Bildirim İçeriği: {notification.body}</p>
        </div>
      )}
    </div>
  );
};
