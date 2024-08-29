import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/widgets/header";
import { GeneralLayout } from "@/widgets/general-layout";

export const metadata: Metadata = {
  title: "Yolugry",
  description: "",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <link rel="icon" href="/favicon.svg" sizes="any" />
      <body className="scrollbar-hide">
        <GeneralLayout />
        {children}
      </body>
    </html>
  );
}
