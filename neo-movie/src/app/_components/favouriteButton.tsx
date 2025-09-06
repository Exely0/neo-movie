"use client";

import React from "react";
import { useSession, signIn } from "next-auth/react";
import { api } from "@/trpc/react";
import { Heart, HeartCrack } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function FavouriteButton({
  tmdbId,
  title,
  posterPath,
  type,
}: {
  tmdbId: number;
  title?: string;
  posterPath?: string | null;
  type: "MOVIE" | "TV";
}) {
  const { data: session } = useSession();
  const utils = api.useUtils();

  const isFavouritedQuery = api.favourites.isFavourited.useQuery(
    { tmdbId },
    { enabled: !!session?.user?.id },
  );

  const add = api.favourites.add.useMutation({
    async onSuccess() {
      await utils.favourites.list.invalidate();
      await utils.favourites.isFavourited.invalidate({ tmdbId });
    },
  });

  const remove = api.favourites.remove.useMutation({
    async onSuccess() {
      await utils.favourites.list.invalidate();
      await utils.favourites.isFavourited.invalidate({ tmdbId });
    },
  });

  const loading =
    add.isPending || remove.isPending || isFavouritedQuery.isLoading;
  const isFav = !!isFavouritedQuery.data;

  async function onToggle() {
    if (!session) {
      return; 
    }
    if (isFav) {
      await remove.mutateAsync({ tmdbId });
    } else {
      await add.mutateAsync({
        tmdbId,
        title: title ?? "",
        posterPath: posterPath ?? null,
        type,
      });
    }
  }

  if (!session) {
    return null;
  }

  return (
    <Button
      variant={"ghost"}
      onClick={onToggle}
      disabled={loading}
      className="bg-pink-500"
    >
      {!isFav ? (
        <Heart className="h-4 w-4" />
      ) : (
        <HeartCrack className="h-4 w-4" />
      )}
      <span>{isFav ? "Retirer" : "Ajouter"}</span>
    </Button>
  );
}
