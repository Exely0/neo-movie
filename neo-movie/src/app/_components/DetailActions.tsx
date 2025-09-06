"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ExternalLink, ArrowLeft, Play } from "lucide-react";
import FavouriteButton from "./favouriteButton";
import WatchedButton from "./watchedButton";
import { SessionProvider } from "next-auth/react";

export default function DetailActions({
  resource,
  id,
  trailerUrl,
  tmdbPage,
  title,
  posterPath,
}: {
  resource: "movie" | "tv";
  id: number;
  trailerUrl?: string | null;
  tmdbPage?: string;
  title?: string;
  posterPath?: string | null;
}) {
  const router = useRouter();
  const key = `neo_favs_${resource}`;
  const [isFav, setIsFav] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return;
      const arr: number[] = JSON.parse(raw);
      setIsFav(arr.includes(id));
    } catch {
      setIsFav(false);
    }
  }, [id, key]);

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        onClick={() => router.back()}
        className="bg-secondary inline-flex items-center gap-2"
      >
        <ArrowLeft className="h-4 w-4" /> Retour
      </Button>

      <SessionProvider>
        <FavouriteButton
          tmdbId={id}
          type={resource.toUpperCase() as "MOVIE" | "TV"}
          title={title}
          posterPath={posterPath}
        />
        
        <WatchedButton
          tmdbId={id}
          type={resource.toUpperCase() as "MOVIE" | "TV"}
          title={title}
          posterPath={posterPath}
        />
      </SessionProvider>

      {trailerUrl && (
        <a href={trailerUrl} target="_blank" rel="noreferrer">
          <Button
            type="button"
            variant={"ghost"}
            className="bg-primary inline-flex items-center gap-2"
          >
            <Play className="h-4 w-4" /> Bande-annonce
          </Button>
        </a>
      )}

      {tmdbPage && (
        <a href={tmdbPage} target="_blank" rel="noreferrer">
          <Button
            type="button"
            variant="ghost"
            className="inline-flex items-center gap-2 bg-yellow-500"
          >
            <ExternalLink className="h-4 w-4" /> TMDb
          </Button>
        </a>
      )}
    </>
  );
}
