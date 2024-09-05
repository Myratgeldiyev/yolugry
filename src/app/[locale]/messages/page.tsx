"use client";
import React from "react";

export default function MessagesPage() {
  React.useEffect(() => {
    const socket = new WebSocket("wss://api-dev.yolugry.com/ws/notifications");
    socket.addEventListener("open", (event: any) => {
      console.log("websocket connected");
    });
    socket.addEventListener("message", (event: any) => {
      console.log(`Received message : ${event}`);
    });
  }, []);

  return <div className="w-full"></div>;
}
