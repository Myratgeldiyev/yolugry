"use client";
import { Container } from "@/shared/ui/container";
import Image from "next/image";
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

  return (
    <Container>
      <div
        className="w-full flex flex-col h-screen
      items-center justify-center lg:pt-[100px]  "
      >
        <div className="flex w-full bg-white lg:bg-transparent flex-col h-full items-center justify-center">
          <Image
            src="/chats.svg"
            alt="chat"
            className="w-full lg:w-[50%]"
            width={120}
            height={120}
          />
          <h1 className="text-[22px] lg:text-[36px] font-semibold text-center">
            Your messages will be here
          </h1>
        </div>
      </div>
    </Container>
  );
}
