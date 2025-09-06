import React from "react";

export default function ContentClientSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="relative h-[65vh] min-h-[320px] w-full overflow-hidden rounded-lg bg-gradient-to-br from-gray-800 via-gray-900 to-black">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05),transparent_60%)]" />
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="h-10 w-2/3 max-w-xl rounded bg-white/10" />
          <div className="mt-4 h-4 w-1/2 max-w-md rounded bg-white/10" />
          <div className="mt-3 flex gap-3">
            <div className="h-10 w-28 rounded bg-white/10" />
            <div className="h-10 w-20 rounded bg-white/10" />
          </div>
        </div>
      </div>

      <div className="container mx-auto">
        <div className="mb-4 flex items-center justify-between">
          <div className="h-8 w-48 rounded bg-white/10" />
          <div className="flex gap-2">
            <div className="h-10 w-10 rounded bg-white/10" />
            <div className="h-10 w-10 rounded bg-white/10" />
          </div>
        </div>
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-64 w-64 flex-shrink-0 rounded-lg bg-white/5 md:h-80 md:w-80" />
          ))}
        </div>

        <div className="my-8 rounded-lg bg-black/60 p-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="flex-1 space-y-2">
              <div className="h-12 w-full rounded bg-white/10" />
            </div>
            <div className="w-full md:w-32">
              <div className="h-12 w-full rounded bg-white/10" />
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="h-12 w-32 rounded bg-white/10" />
              <div className="h-12 w-36 rounded bg-white/10" />
              <div className="h-12 w-36 rounded bg-white/10" />
            </div>
          </div>
        </div>

        {/* Results title */}
        <div className="mb-4 h-7 w-40 rounded bg-white/10" />

        {/* Results grid skeleton */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="h-64 w-full rounded-lg bg-white/5" />
          ))}
        </div>

        {/* Pagination skeleton */}
        <div className="mt-8 flex justify-center gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-9 w-9 rounded bg-white/10" />
          ))}
        </div>
      </div>
    </div>
  );
}
