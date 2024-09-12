"use client";
import { getAccessToken } from "@/shared/lib/cookies/token";
import { Container } from "@/shared/ui/container";
import Image from "next/image";
import React from "react";

export default function MessagesPage() {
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

          <div>
            <p>Mesajlar: </p>
          </div>
        </div>
      </div>
    </Container>
  );
}
