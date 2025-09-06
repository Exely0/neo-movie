import React, { Suspense } from "react";
import ContentClient from "@/app/_components/ContentClient";
import ContentClientSkeleton from "@/app/_components/ContentClientSkeleton";

async function loadInitial(resource: string) {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) return { popular: [], genres: [] };
  const base = "https://api.themoviedb.org/3";
  const headers = { next: { revalidate: 60 } } as RequestInit;
  try {
    const [popularRes, genresRes] = await Promise.all([
      fetch(`${base}/${resource}/popular?api_key=${apiKey}&language=fr-FR&page=1`, headers),
      fetch(`${base}/genre/${resource}/list?api_key=${apiKey}&language=fr-FR`, headers),
    ]);
    const popularJson = await popularRes.json();
    const genresJson = await genresRes.json();
    return {
      popular: popularJson.results ?? [],
      genres: genresJson.genres ?? [],
    };
  } catch {
    return { popular: [], genres: [] };
  }
}

export default async function MoviesPage({ params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  const initial = await loadInitial(resource);
  return (
    <div className="min-h-screen bg-black">
      <div className="mx-auto w-full pb-8">
        <Suspense fallback={<ContentClientSkeleton />}> 
          <ContentClient
            initialPopular={initial.popular}
            initialGenres={initial.genres}
            resource={resource as any}
          />
        </Suspense>
      </div>
    </div>
  );
}
