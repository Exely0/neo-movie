import "@/styles/globals.css";

import { type Metadata } from "next";
import { Geist } from "next/font/google";

import { TRPCReactProvider } from "@/trpc/react";
import Header from "./_components/Header";
import { SessionProvider } from "next-auth/react";

export const metadata: Metadata = {
  title: "Neo Movie",
  description: "Application de streaming et de gestion de films - Explorez, recherchez et gérez vos films et séries favoris",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
};

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geist.variable}`}>
      <body className="bg-black">
        <SessionProvider>
          <TRPCReactProvider>
            <Header />
            {children}
          </TRPCReactProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
