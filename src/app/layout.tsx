import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/widgets/header";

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
      <body className="scrollbar-hide">
        <Header />

        {children}
      </body>
    </html>
  );
}
