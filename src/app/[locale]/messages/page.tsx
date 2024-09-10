"use client";
import { getAccessToken } from "@/shared/lib/cookies/token";
import { Container } from "@/shared/ui/container";
import Image from "next/image";
import React from "react";

export default function MessagesPage() {
  const token = getAccessToken();
  const [message, setMessage] = React.useState<any>(null); // JSON olarak gelecek diye varsayıyoruz

  React.useEffect(() => {
    if (!token) {
      console.error("Access token bulunamadı!");
      return;
    }

    const socket = new WebSocket(
      `wss://api-dev.yolugry.com/ws/notifications?access_token=${token}`
    );

    socket.addEventListener("open", () => {
      console.log("WebSocket connected");
    });

    socket.addEventListener("message", (event: MessageEvent) => {
      console.log(`Message received: ${event.data}`);

      try {
        const parsedData = JSON.parse(event.data);
        setMessage(parsedData);
      } catch (error) {
        console.error("Message :", event.data);
      }
    });

    socket.addEventListener("error", (error: Event) => {
      console.error("WebSocket error:", error);
    });

    socket.addEventListener("close", () => {
      console.log("WebSocket connection closed");
    });

    return () => {
      socket.close();
      console.log("WebSocket connection cleared");
    };
  }, [token]);

  return (
    <Container>
      <div className="w-full flex flex-col h-screen items-center justify-center lg:pt-[100px]">
        <div className="flex w-full bg-white lg:bg-transparent flex-col h-full items-center justify-center">
          <Image
            src="/chats.svg"
            alt="chat"
            className="w-full lg:w-[50%]"
            width={120}
            height={120}
          />
          <h1 className="text-[22px] lg:text-[36px] font-semibold text-center">
            Mesajlarınız burada görünecek
          </h1>
          {message ? (
            <div>
              <p>Mesaj: {message.content}</p> {/* Mesaj içeriği */}
              <p>Gönderen: {message.sender}</p> {/* Örnek bir field */}
            </div>
          ) : (
            <p>Henüz mesaj yok</p>
          )}
        </div>
      </div>
    </Container>
  );
}
