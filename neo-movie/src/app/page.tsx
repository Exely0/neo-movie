"use client";

import React from "react";
import ConstellationCanvas from "@/app/_components/ConstellationCanvas";
import HomeContent from "./_components/HomeContent";

export default function HeroWithConstellation() {
  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center gap-6 overflow-hidden bg-[#050506]">
      <div className="absolute inset-0">
        <ConstellationCanvas

        />
      </div>

      <HomeContent />
    </div>
  );
}
