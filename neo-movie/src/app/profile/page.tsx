import React from "react";
import ProfileClient from "@/app/_components/ProfileClient";
import { SessionProvider } from "next-auth/react";
import ConstellationCanvas from "../_components/ConstellationCanvas";

export default function ProfilePage() {
  return (
    <>
      <SessionProvider>
        <ProfileClient />
      </SessionProvider>
    </>
  );
}
