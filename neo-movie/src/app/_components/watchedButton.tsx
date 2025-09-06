"use client";

import React from "react";
import { useSession } from "next-auth/react";
import { api } from "@/trpc/react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function WatchedButton({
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

  const isWatchedQuery = api.watched.isWatched.useQuery(
    { tmdbId },
    { enabled: !!session?.user?.id },
  );

  const add = api.watched.add.useMutation({
    async onSuccess() {
      await utils.watched.list.invalidate();
      await utils.watched.isWatched.invalidate({ tmdbId });
    },
  });

  const remove = api.watched.remove.useMutation({
    async onSuccess() {
      await utils.watched.list.invalidate();
      await utils.watched.isWatched.invalidate({ tmdbId });
    },
  });

  const loading =
    add.isPending || remove.isPending || isWatchedQuery.isLoading;
  const isWatched = !!isWatchedQuery.data;

  async function onToggle() {
    if (!session) {
      return;
    }
    if (isWatched) {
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
      className="bg-blue-500"
    >
      {!isWatched ? (
        <Eye className="h-4 w-4" />
      ) : (
        <EyeOff className="h-4 w-4" />
      )}
      <span>{isWatched ? "Non vu" : "Vu"}</span>
    </Button>
  );
}
